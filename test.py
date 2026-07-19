import requests
import pytest
import unittest


responqqse = requests.get("https://www.riccardodegni.com") 
print(responqqse.status_code)
message = "Python è installato correttamente!"
print(message)
assert responqqse.status_code == 200, "La richiesta non è andata a buon fine"

def divide(a, b):
    return a / b

def test_divide_by_zero():
    with pytest.raises(ZeroDivisionError):
        divide(10, 0)

# LA FIXTURE - Le fixture in pytest sono funzioni che forniscono un ambiente di test preconfigurato.
# Le fixture vengono utilizzate per preparare dati, configurare risorse o eseguire operazioni necessarie prima di eseguire i test.
# Le fixture possono essere condivise tra più test, consentendo di evitare la duplicazione del codice e migliorare la manutenibilità dei test.
# Le fixture vengono create utilizzando il decoratore @pytest.fixture e possono essere richiamate nei test come 
# argomenti.    
        
 
@pytest.fixture
def user():
    return {
        "name": "Alice", 
        "age": 30
        }  
def test_user_age(user):
    assert user["name"] == "Alice"
    assert user["age"] == 30
        

# LA PARAMETRIZZAZIONE DEI TEST - La parametrizzazione dei test in pytest consente di eseguire lo stesso test con diversi set di dati,
# migliorando la copertura dei test e semplificando la gestione dei casi di test multipli. La parametrizzazione viene realizzata 
# utilizzando il decoratore @pytest.mark.parametrize, che consente di specificare i parametri e i 
# valori da utilizzare nei test. 

@pytest.mark.parametrize (
    "a, b, expected"
) [
    (10, 2, 5),
    (15, 3, 5),
    (20, 4, 5)
]
def test_divide(a, b, expected):
    assert divide(a, b) == expected
    
#IL MOCKING - Il mocking è una tecnica utilizzata nei test per simulare il comportamento di oggetti o
# funzioni che non sono ancora implementati o che sono difficili da testare direttamente. 
# Il mocking consente di isolare il codice in fase di test e di verificare il comportamento del
# codice in modo più controllato. In Python, il mocking può essere realizzato utilizzando la libreria unittest.mock,
# che fornisce strumenti per creare oggetti mock e definire il loro comportamento.

from unittest.mock import Mock

api = Mock()
api.get_user.return_value = {
    "name": "Alice",
    "age": 30
}
result = api.get_user()
assert result["name"] == "Alice"
assert result["age"] == 30

def add(a, b):
    return a + b

class TestAddFunction(unittest.TestCase):
    def test_add_positive_numbers(self):
        self.assertEqual(add(2, 3), 5)

    def test_add_negative_numbers(self):
        self.assertEqual(add(-2, -3), -5)

    def test_add_mixed_numbers(self):
        self.assertEqual(add(-2, 3), 1)
if __name__ == "__main__":
    unittest.main()
    