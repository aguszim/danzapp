package main

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestAudioChunksAppendInOrderAndReplaceOnNewTake(t *testing.T) {
	dir := t.TempDir()
	s, err := openStore(filepath.Join(dir, "event.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer s.Close()
	h := handler(s)
	put := httptest.NewRequest("PUT", "/api/state", bytes.NewBufferString(`{"judges":[{"id":"j1","code":"abc","name":"Ana Paz"}],"routines":[{"id":"r1","order":4,"competitor":"Sol","choreo":"Luna","academy":"Ritmo"}],"criteria":[],"scores":{}}`))
	put.RemoteAddr, put.Host = "127.0.0.1:1", "127.0.0.1:3000"
	put.Header.Set("X-Event-Version", "0")
	w := httptest.NewRecorder()
	h.ServeHTTP(w, put)
	if w.Code != 204 {
		t.Fatal(w.Code, w.Body)
	}
	subir := func(take string, seq int, final string, datos string) (int, map[string]any) {
		url := "/api/judge-audio/abc?routine=r1&take=" + take + "&seq=" + string(rune('0'+seq)) + "&final=" + final + "&seconds=7&mime=audio/webm"
		r := httptest.NewRequest("POST", url, strings.NewReader(datos))
		r.RemoteAddr = "192.168.1.20:5000"
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		var cuerpo map[string]any
		json.Unmarshal(w.Body.Bytes(), &cuerpo)
		return w.Code, cuerpo
	}
	if c, _ := subir("t1", 0, "0", "AAA"); c != 200 {
		t.Fatal("primer fragmento", c)
	}
	if c, _ := subir("t1", 0, "0", "AAA"); c != 200 { // reintento: no se duplica
		t.Fatal("reintento", c)
	}
	if c, cuerpo := subir("t1", 2, "0", "CCC"); c != 409 || cuerpo["expected"] != float64(1) {
		t.Fatal("hueco aceptado", c, cuerpo)
	}
	if c, cuerpo := subir("t1", 1, "1", "BBB"); c != 200 || cuerpo["complete"] != true {
		t.Fatal("último fragmento", c, cuerpo)
	}
	ruta := filepath.Join(dir, "audios", "r1", "j1.webm")
	if datos, _ := os.ReadFile(ruta); string(datos) != "AAABBB" {
		t.Fatalf("archivo: %q", datos)
	}
	// Una toma nueva reemplaza la anterior.
	if c, _ := subir("t2", 1, "0", "X"); c != 409 {
		t.Fatal("toma nueva sin empezar de cero", c)
	}
	if c, _ := subir("t2", 0, "1", "NUEVO"); c != 200 {
		t.Fatal("toma nueva", c)
	}
	if datos, _ := os.ReadFile(ruta); string(datos) != "NUEVO" {
		t.Fatalf("no se reemplazó: %q", datos)
	}
	// Un juez desconocido no puede subir.
	r := httptest.NewRequest("POST", "/api/judge-audio/nada?routine=r1&take=t&seq=0", strings.NewReader("x"))
	r.RemoteAddr = "192.168.1.20:5000"
	w = httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Code != 404 {
		t.Fatal("juez desconocido", w.Code)
	}
	// La tablet no puede listar ni descargar audios; la mesa sí.
	r = httptest.NewRequest("GET", "/api/audio", nil)
	r.RemoteAddr = "192.168.1.20:5000"
	w = httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Code != 403 {
		t.Fatal("tablet listó audios", w.Code)
	}
	r = httptest.NewRequest("GET", "/api/export/audios.zip", nil)
	r.RemoteAddr, r.Host = "127.0.0.1:1", "127.0.0.1:3000"
	w = httptest.NewRecorder()
	h.ServeHTTP(w, r)
	lector, err := zip.NewReader(bytes.NewReader(w.Body.Bytes()), int64(w.Body.Len()))
	if err != nil || len(lector.File) != 1 {
		t.Fatal("zip", err)
	}
	if lector.File[0].Name != "audios/Ritmo/004_Sol - Luna/Juez_Ana Paz.webm" {
		t.Fatal("nombre en el zip:", lector.File[0].Name)
	}
	f, _ := lector.File[0].Open()
	if contenido, _ := io.ReadAll(f); string(contenido) != "NUEVO" {
		t.Fatal("contenido del zip")
	}
	r = httptest.NewRequest("GET", "/api/audio/file?routine=r1&judge=j1", nil)
	r.RemoteAddr, r.Host = "127.0.0.1:1", "127.0.0.1:3000"
	w = httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Code != http.StatusOK || w.Body.String() != "NUEVO" || w.Header().Get("Content-Type") != "audio/webm" {
		t.Fatal("descarga", w.Code, w.Header())
	}
}
