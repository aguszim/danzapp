package main

// Historial de cambios: cada vez que se guarda el evento, el servidor compara el estado anterior con
// el nuevo y anota qué cambió, cuándo y desde dónde. No guarda los valores anteriores (no hace
// falta según lo acordado), solo una descripción legible.

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"reflect"
	"sort"
	"strconv"
	"time"
)

func crearTablaHistorial(db *sql.DB) error {
	_, err := db.Exec(`CREATE TABLE IF NOT EXISTS historial (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, origen TEXT NOT NULL, descripcion TEXT NOT NULL)`)
	return err
}

type entradaHistorial struct {
	ID          int64  `json:"id"`
	Fecha       string `json:"fecha"`
	Origen      string `json:"origen"`
	Descripcion string `json:"descripcion"`
}

// anotarHistorial guarda varias descripciones con el mismo origen (dentro de la transacción).
func anotarHistorial(tx *sql.Tx, origen string, descripciones []string) error {
	ahora := time.Now().UTC().Format(time.RFC3339)
	for _, d := range descripciones {
		if _, err := tx.Exec(`INSERT INTO historial(fecha,origen,descripcion) VALUES(?,?,?)`, ahora, origen, d); err != nil {
			return err
		}
	}
	return nil
}

// origenPeticion: "Mesa" en esta computadora, "Mesa (192.168.x.x)" desde otro dispositivo.
func origenPeticion(r *http.Request) string {
	if isLocal(r) {
		return "Mesa"
	}
	return "Mesa (" + ipCliente(r) + ")"
}

type estadoParaComparar struct {
	Event      map[string]any                       `json:"event"`
	Categories []map[string]any                     `json:"categories"`
	Criteria   []map[string]any                     `json:"criteria"`
	Discard    *bool                                `json:"discard"`
	Judges     []map[string]any                     `json:"judges"`
	Routines   []map[string]any                     `json:"routines"`
	Scores     map[string]map[string]map[string]any `json:"scores"`
}

func texto(m map[string]any, clave string) string {
	if v, ok := m[clave]; ok && v != nil {
		return fmt.Sprint(v)
	}
	return ""
}

func porID(lista []map[string]any) map[string]map[string]any {
	resultado := map[string]map[string]any{}
	for _, item := range lista {
		resultado[texto(item, "id")] = item
	}
	return resultado
}

func nombreRutina(r map[string]any) string {
	orden := texto(r, "order")
	if n, err := strconv.ParseFloat(orden, 64); err == nil {
		orden = strconv.Itoa(int(n))
	}
	nombre := texto(r, "competitor")
	if c := texto(r, "choreo"); c != "" {
		nombre += " «" + c + "»"
	}
	return "N.º " + orden + " " + nombre
}

// sinClaves copia un mapa sin algunas claves (para comparar ignorando, por ejemplo, el orden).
func sinClaves(m map[string]any, claves ...string) map[string]any {
	copia := map[string]any{}
	for k, v := range m {
		copia[k] = v
	}
	for _, k := range claves {
		delete(copia, k)
	}
	return copia
}

// describirCambios compara dos estados (JSON) y devuelve frases como "Se agregó la rutina N.º 4 Sol".
func describirCambios(anteriorJSON, nuevoJSON []byte) []string {
	var antes, despues estadoParaComparar
	json.Unmarshal(anteriorJSON, &antes)
	if json.Unmarshal(nuevoJSON, &despues) != nil {
		return nil
	}
	var cambios []string
	if len(anteriorJSON) == 0 || string(anteriorJSON) == "null" {
		return []string{"Se creó el evento"}
	}
	if !reflect.DeepEqual(antes.Event, despues.Event) {
		var campos []string
		for _, c := range []struct{ clave, nombre string }{{"name", "nombre"}, {"titleFirst", "nombre"}, {"titleSecond", "nombre"}, {"subtitle", "texto del encabezado"}, {"venue", "sede"}, {"date", "fecha"}, {"tiebreak", "regla de empates"}, {"httpsLinks", "enlaces HTTPS"}, {"audioMaxSeconds", "duración máxima del audio"}, {"logoUrl", "logo"}} {
			if texto(antes.Event, c.clave) != texto(despues.Event, c.clave) && !contiene(campos, c.nombre) {
				campos = append(campos, c.nombre)
			}
		}
		if len(campos) == 0 {
			campos = []string{"datos generales"}
		}
		cambios = append(cambios, "Evento: cambió "+unir(campos))
	}
	if !reflect.DeepEqual(antes.Categories, despues.Categories) {
		cambios = append(cambios, "Se modificaron las categorías")
	}
	if !reflect.DeepEqual(antes.Discard, despues.Discard) && despues.Discard != nil {
		if *despues.Discard {
			cambios = append(cambios, "Se activó el descarte de la nota mayor y la menor")
		} else {
			cambios = append(cambios, "Se desactivó el descarte de la nota mayor y la menor")
		}
	}
	cambios = append(cambios, comparar(porID(antes.Criteria), porID(despues.Criteria), func(c map[string]any) string { return "el criterio " + texto(c, "name") }, nil)...)
	cambios = append(cambios, comparar(porID(antes.Judges), porID(despues.Judges), func(j map[string]any) string { return "el juez " + texto(j, "name") }, func(a, d map[string]any) string {
		if texto(a, "retired") != texto(d, "retired") {
			if texto(d, "retired") == "true" {
				return "Se retiró al juez " + texto(d, "name") + " (sus notas se conservan)"
			}
			return "Se reincorporó al juez " + texto(d, "name")
		}
		return ""
	})...)
	rutinasAntes, rutinasDespues := porID(antes.Routines), porID(despues.Routines)
	reordenadas := 0
	cambios = append(cambios, comparar(rutinasAntes, rutinasDespues, func(r map[string]any) string { return "la rutina " + nombreRutina(r) }, func(a, d map[string]any) string {
		if texto(a, "closed") != texto(d, "closed") {
			if texto(d, "closed") == "true" {
				return "Se cerró " + nombreRutina(d)
			}
			return "Se reabrió " + nombreRutina(d)
		}
		if reflect.DeepEqual(sinClaves(a, "order"), sinClaves(d, "order")) {
			reordenadas++
			return "-" // solo cambió el orden: se resume abajo
		}
		return ""
	})...)
	if reordenadas > 0 {
		cambios = append(cambios, "Se cambió el orden de salida")
	}
	cambios = append(cambios, cambiosDeNotas(antes, despues, rutinasDespues)...)
	resultado := cambios[:0]
	for _, c := range cambios {
		if c != "-" {
			resultado = append(resultado, c)
		}
	}
	return resultado
}

// comparar describe altas, bajas y modificaciones. especial puede devolver una frase propia
// (o "-" para omitirla); si devuelve "", se usa "Se modificó …".
func comparar(antes, despues map[string]map[string]any, nombre func(map[string]any) string, especial func(a, d map[string]any) string) []string {
	var cambios []string
	ids := make([]string, 0, len(despues))
	for id := range despues {
		ids = append(ids, id)
	}
	sort.Strings(ids)
	for _, id := range ids {
		d := despues[id]
		a, existia := antes[id]
		switch {
		case !existia:
			cambios = append(cambios, "Se agregó "+nombre(d))
		case !reflect.DeepEqual(a, d):
			if especial != nil {
				if frase := especial(a, d); frase != "" {
					cambios = append(cambios, frase)
					continue
				}
			}
			cambios = append(cambios, "Se modificó "+nombre(d))
		}
	}
	for id, a := range antes {
		if _, sigue := despues[id]; !sigue {
			cambios = append(cambios, "Se eliminó "+nombre(a))
		}
	}
	return cambios
}

func cambiosDeNotas(antes, despues estadoParaComparar, rutinas map[string]map[string]any) []string {
	jueces := porID(append(antes.Judges, despues.Judges...))
	var cambios []string
	nombreJuez := func(id string) string {
		if j, ok := jueces[id]; ok {
			return texto(j, "name")
		}
		return "un juez"
	}
	nombreR := func(id string) string {
		if r, ok := rutinas[id]; ok {
			return nombreRutina(r)
		}
		return "una rutina eliminada"
	}
	for juez, notas := range despues.Scores {
		for rutina, nota := range notas {
			anterior, existia := antes.Scores[juez][rutina]
			if !existia {
				cambios = append(cambios, "La mesa cargó la nota de "+nombreJuez(juez)+" en "+nombreR(rutina))
			} else if !reflect.DeepEqual(anterior["values"], nota["values"]) {
				cambios = append(cambios, "La mesa modificó la nota de "+nombreJuez(juez)+" en "+nombreR(rutina))
			}
		}
	}
	for juez, notas := range antes.Scores {
		for rutina := range notas {
			if _, sigue := despues.Scores[juez][rutina]; !sigue {
				cambios = append(cambios, "Se borró la nota de "+nombreJuez(juez)+" en "+nombreR(rutina))
			}
		}
	}
	sort.Strings(cambios)
	return cambios
}

func contiene(lista []string, v string) bool {
	for _, x := range lista {
		if x == v {
			return true
		}
	}
	return false
}

func unir(lista []string) string {
	if len(lista) <= 1 {
		return fmt.Sprint(lista[0])
	}
	resultado := lista[0]
	for i, v := range lista[1:] {
		if i == len(lista)-2 {
			resultado += " y " + v
		} else {
			resultado += ", " + v
		}
	}
	return resultado
}

func rutasHistorial(s *Store, mux *http.ServeMux) {
	mux.HandleFunc("/api/historial", func(w http.ResponseWriter, r *http.Request) {
		limite, err := strconv.Atoi(r.URL.Query().Get("limit"))
		if err != nil || limite <= 0 || limite > 2000 {
			limite = 300
		}
		filas, err := s.db.Query(`SELECT id,fecha,origen,descripcion FROM historial ORDER BY id DESC LIMIT ?`, limite)
		if err != nil {
			http.Error(w, "error de lectura", 500)
			return
		}
		defer filas.Close()
		lista := []entradaHistorial{}
		for filas.Next() {
			var e entradaHistorial
			if filas.Scan(&e.ID, &e.Fecha, &e.Origen, &e.Descripcion) == nil {
				lista = append(lista, e)
			}
		}
		responderJSON(w, 200, lista)
	})
}
