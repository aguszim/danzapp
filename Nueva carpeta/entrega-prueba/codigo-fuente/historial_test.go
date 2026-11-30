package main

import (
	"strings"
	"testing"
)

func TestDescribeChanges(t *testing.T) {
	antes := `{"event":{"venue":"A"},"discard":true,"criteria":[{"id":"t","name":"Técnica","weight":50}],
	"judges":[{"id":"j1","name":"Ana"}],"routines":[{"id":"r1","order":1,"competitor":"Sol"},{"id":"r2","order":2,"competitor":"Río","choreo":"Agua"}],"scores":{}}`
	despues := `{"event":{"venue":"B"},"discard":false,"criteria":[{"id":"t","name":"Técnica","weight":60}],
	"judges":[{"id":"j1","name":"Ana","retired":true},{"id":"j2","name":"Beto"}],
	"routines":[{"id":"r2","order":1,"competitor":"Río","choreo":"Agua","closed":true},{"id":"r3","order":2,"competitor":"Mar"}],
	"scores":{"j1":{"r2":{"values":{"t":8}}}}}`
	todo := strings.Join(describirCambios([]byte(antes), []byte(despues)), " | ")
	for _, esperado := range []string{
		"Evento: cambió sede",
		"Se desactivó el descarte",
		"Se modificó el criterio Técnica",
		"Se retiró al juez Ana",
		"Se agregó el juez Beto",
		"Se cerró N.º 1 Río «Agua»",
		"Se agregó la rutina N.º 2 Mar",
		"Se eliminó la rutina N.º 1 Sol",
		"La mesa cargó la nota de Ana en N.º 1 Río «Agua»",
	} {
		if !strings.Contains(todo, esperado) {
			t.Errorf("falta %q en: %s", esperado, todo)
		}
	}
	if got := describirCambios(nil, []byte(antes)); len(got) != 1 || got[0] != "Se creó el evento" {
		t.Fatal(got)
	}
}
