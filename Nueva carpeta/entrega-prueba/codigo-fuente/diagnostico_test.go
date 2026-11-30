package main

import (
	"archive/zip"
	"bytes"
	"io"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestDiagnosticLogAndReport(t *testing.T) {
	dir := t.TempDir()
	s, err := openStore(filepath.Join(dir, "event.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer s.Close()
	h := handler(s)
	r := httptest.NewRequest("PUT", "/api/state", bytes.NewBufferString(`{"criteria":[{"id":"t","name":"Técnica","min":1,"max":10,"weight":90}],"judges":[{"id":"j1","code":"secreto123","name":"Ana"},{"id":"j2","code":"otro","name":"Beto"}],"routines":[{"id":"r1"}],"scores":{}}`))
	r.RemoteAddr, r.Host = "127.0.0.1:1", "127.0.0.1:3000"
	r.Header.Set("X-Event-Version", "0")
	h.ServeHTTP(httptest.NewRecorder(), r)
	// Nota rechazada (fuera de rango): queda en el registro sin el código del juez.
	r = httptest.NewRequest("POST", "/api/judge/secreto123", bytes.NewBufferString(`{"routine_id":"r1","values":{"t":50}}`))
	r.RemoteAddr = "192.168.1.20:1"
	h.ServeHTTP(httptest.NewRecorder(), r)
	// La tablet de Ana manda su estado: 2 notas pendientes y un error.
	r = httptest.NewRequest("POST", "/api/judge-diag/secreto123", bytes.NewBufferString(`{"dispositivo":"Android Chrome","estado":{"notasPendientes":2,"puedeGrabar":false,"motivoSinGrabar":"falta HTTPS"},"eventos":[{"fecha":"hoy","tipo":"conexión","mensaje":"sin red"}]}`))
	r.RemoteAddr = "192.168.1.20:1"
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Code != 204 {
		t.Fatal("reporte de la tablet", w.Code)
	}
	registro, _ := os.ReadFile(filepath.Join(dir, archivoDiagnostico))
	if !strings.Contains(string(registro), "/api/judge/… → 400") || strings.Contains(string(registro), "secreto123") {
		t.Fatalf("registro: %s", registro)
	}
	if !strings.Contains(string(registro), "Juez Ana") || !strings.Contains(string(registro), "sin red") {
		t.Fatalf("faltan los errores de la tablet: %s", registro)
	}
	r = httptest.NewRequest("GET", "/api/diagnostico/informe", nil)
	r.RemoteAddr, r.Host = "127.0.0.1:1", "127.0.0.1:3000"
	w = httptest.NewRecorder()
	h.ServeHTTP(w, r)
	z, err := zip.NewReader(bytes.NewReader(w.Body.Bytes()), int64(w.Body.Len()))
	if err != nil {
		t.Fatal(err)
	}
	var resumen string
	for _, f := range z.File {
		if f.Name == "resumen.txt" {
			rc, _ := f.Open()
			b, _ := io.ReadAll(rc)
			resumen = string(b)
		}
	}
	for _, esperado := range []string{
		"La tablet de Ana tiene 2 nota(s) sin llegar a la mesa",
		"La tablet de Beto nunca se conectó",
		"suman 90.00 %",
		"Qué hacer:",
	} {
		if !strings.Contains(resumen, esperado) {
			t.Errorf("falta %q en el resumen:\n%s", esperado, resumen)
		}
	}
	if strings.Contains(resumen, "secreto123") {
		t.Fatal("el informe incluye el código del juez")
	}
}
