# 1. INDENTAZIONE - in python non esistono parentei graffe o delimitatori espliciti per identficare
#  i blocchi logici ed è l'indentazione a definire i blocchi di codice, è importante mantenere 
# un'indentazione coerente. il livello di rientro indica quali istruzioni appartengono a quale blocco di codice.
# La convezione  più diffusa  prevede l'uso di 4 spaziper ogni livello. 

from pkgutil import get_data


if True:
    print("Questo codice appartiene al blocco if")
    print("Anche questa riga è parte del blocco if")

    print("Questo codice è al di fuori del blocco if")


# 2. SEPARATORI DI ISTRUZIONI - in python, ogni istruzione è normalmente scritta su una nuova riga,
#  ma è possibile scrivere più istruzioni sulla stessa riga utilizzando il punto e virgola (;) come separatore.
#  Tuttavia, è importante notare che l'uso del punto e virgola per separare le istruzioni sulla
#  stessa riga è generalmente sconsigliato, poiché può rendere il codice meno leggibile e più difficile da mantenere.

x = 10; y = 20; print(x + y)

x = 10
y = 20
print(x + y)


# 3. VARIABILI - in python una varia bile rappresenta un riferimento a un valore memorizzato in memoria.
# non ha un comando o una keyword per creare le variabili, ma viene creata nel momento in cui le si assegna un valore per la prima volta
# Python è un linguaggio dinamicamente tipizzato, quindi non e necessariodichiarare il tipo di variabile 
# in anticipo, in quanto il tipo è determinato dal valore assegnato.
# E'importante evitare nomi troppo generici o poco descrittivi, inoltre i nomi delle variabili sono case-sensitive,
#  quindi "variabile" e "Variabile" sono considerate due variabili distinte.
# le regole per i nomi delle variabili in python sono:
# - devono iniziare con una lettera (a-z, A-Z) o un underscore (_)
# - possono contenere lettere, numeri e underscore
# - non possono essere parole chiave riservate di python (come "if", "for", "while", ecc.)
# - devono essere descrittivi e significativi per il loro scopo nel codice.


for i in range(5):
    print(i)


# 4. ASSEGNAZIONI MULTIPLE - Python permette anche assegnazioni multiple e riassegnazioni di variabili:

a, b = 10, 20
a = 30
print(a)  # Output: 30

x, y, z = "Arancia", "Mela", "Banana"
print(x)  # Output: Arancia
print(y)  # Output: Mela
print(z)  # Output: Banana

# è importante che il numero di variabili corrisponda esattamente al numero di valori altrimenti si otterrà un errore
# di "ValueError: too many values to unpack" o "ValueError: not enough values to unpack".
# è  possibil assegnare lo stesso valore a più variabili contemporaneamente:

x= y = z = "Arancia"
print(x)  # Output: Arancia
print(y)  # Output: Arancia 
print(z)  # Output: Arancia


# 5. UNPACKING - Python supporta anche l'unpacking, che consente di assegnare i valori di una sequenza 
# (come una lista o una tupla) a più variabili in un'unica operazione.

fruits = ["Arancia", "Mela", "Banana"]
x, y, z = fruits
print(x)  # Output: Arancia
print(y)  # Output: Mela
print(z)  # Output: Banana


# 6. TIPI FONDAMENTALI - Python supporta diversi tipi di dati fondamentali, tra cui:
# - A) Numeri Interi (int): rappresentano numeri interi senza parte decimale, ad esempio: 1, -5, 0.

counter = 10
positionY = -5

# la dimensione dei numeri interi è limitata unicamente dalla memoria RAM disponibile sul computer. A differenza
# di altri linguaggi di programmazione, Python non ha un limite fisso per la dimensione degli interi,
# quindi è possibile lavorare con numeri molto grandi senza preoccuparsi di overflow.

big_number = 10 ** 100  # Un numero molto grande 10 elevato alla 100
print(big_number)  # Output: 100000000000000000000000000000

even_bigger_number = big_number ** 2
print(even_bigger_number)  # Output: 10000000000000000000000000000000... (un numero ancora più grande)

# vi è la possibilità di utilizzare l'underscore (_) come separatorevisivo per migliorare la leggibilità dei numeri grandi:
 
population = 7_800_000_000  # La popolazione mondiale è di circa 7,8 miliardi
print(population)  # Output: 7800000000

# N.B. - Python utilizza di default la base decimale 10, 
# ma supporta anche altre basi numeriche come binaria (base 2), ottale (base 8) ed esadecimale (base 16)
# utilizzando prefissi specifici:
# - 0b o 0B per i numeri binari
# - 0o o 0O per i numeri ottali
# - 0x o 0X per i numeri esadecimali

binary_number = 0b1010  # Numero binario (base 2)
octal_number = 0o12     # Numero ottale (base 8)
hexadecimal_number = 0xA   # Numero esadecimale (base 16)
print(binary_number)  # Output: 10
print(octal_number)   # Output: 10  
print(hexadecimal_number)  # Output: 10

# - B) Numeri in Virgola Mobile (float): rappresentano numeri con parte decimale, ad esempio: 3.14, -0.001, 2.0.

pi = 3.14
temperature = -0.001
speed = 2.0
# i float possono anche essere rappresentati dalla notazione scientifica con una "e" o "E" 
# per indicare la potenza di 10:

x = 35e3  # 35 x 10^3 (35000.0)
y = 12E-4  # 12 x 10^-4 (0.0012)
print(x)  # Output: 35000.0
print(y)  # Output: 0.0012

# i float seguono una rappresentazione binaria a 64 bit (Standard IEEE 754), il che significa che possono rappresentare
# un intervallo molto ampio di valori, ma con una precisione limitata.
result = 0.1 + 0.2
print(result)  # Output: 0.30000000000000004


# - C) Numeri Complessi (complex): i numeri complessi sono utilizzati in contesti scientifici e ingegneristici e matematici
# avanzati, e sono formati da una oarte reale  e una parte immaginaria, contrassegnata dal
#suffisso "j" o "J"

c = 2 + 3j  # Numero complesso con parte reale 2 e parte immaginaria 3
print(c)  # Output: (2+3j)
print(c.real)  # Output: 2.0 (parte reale)
print(c.imag)  # Output: 3.0 (parte immaginaria)

# i numeri complessi sono sempre composti da due float, indipendentemente da come li scrivi.
# anche se la parte reale o quella immaginaria è un numero intero, verrà comunque trattata come un float.
# N.B. - per quanto riguarda l'uso delle basi differenti, con i numeri complessi, valgono
#regole ibride: la parte reale e quella immaginaria possono essere scritte in qualsiasi base (decimale, binaria, ottale, esadecimale),
# ma la parte immaginaria deve sempre essere seguita da "j" o "J" per indicare che si tratta di un numero complesso.

c1 = 0b101 + 3j  # Parte reale in binario, parte immaginaria in decimale
c2 = 0xA + 2j   # Parte reale in esadecimale, parte immaginaria in decimale
print(c1)  # Output: (5+3j)
print(c2)  # Output: (10+2j)

c1 = 0b101 + 3j  # Parte reale in binario, parte immaginaria in decimale
c2 = 0xA + 2.5j   # Parte reale in esadecimale, parte immaginaria in decimale con virgola mobile
print(c1)  # Output: (5+3j)
print(c2)  # Output: (10+2.5j)

print(f"c1: {c1}, parte reale: {c1.real}, parte immaginaria: {c1.imag}")    
print(f"c2: {c2}, parte reale: {c2.real}, parte immaginaria: {c2.imag}") 


# D) Stringhe (str): rapperesentano sequenze di caratteri e sono delimitate da virgolette singole (' '),
# virgolette doppie (" ") o tripla virgolette (''' ''' o """ """) per stringhe multilinea. 

name = "Alice"
greeting = 'Ciao, come stai?'
multiline_string = """Questa è una stringa
multilinea che può estendersi su più righe."""
print(name)  # Output: Alice
print(greeting)  # Output: Ciao, come stai? 
print(multiline_string)  # Output: Questa è una stringa
                         #          multilinea che può estendersi su più righe.
                         

# E) Booleani (bool): rappresentano valori di verità e possono essere solo True o False (con la T e F maiuscole).

is_raining = True
is_sunny = False
print(is_raining)  # Output: True
print(is_sunny)    # Output: False

x = 10
y = 20  
print(x > y)  # Output: False
print(x < y)  # Output: True    



# 7. TIPIZZAZIONE DINAMICA - Python è un linguaggio dinamicamente tipizzato, il che significa che non è 
# necessario dichiarare esplicitamente il tipo di una variabile al momento della sua creazione. 
# Il tipo di una variabile viene determinato automaticamente in base al valore assegnato ad essa. 

x = 10  # x è un intero (int)
print(x)  # Output: 10
x = "Ciao"  # Ora x è una stringa (str)
print(x)  # Output: Ciao

# è possibile verificare il tipo di una variabile utilizzando la funzione built-in type():

print(type(x))  # Output: <class 'str'>
print(type(10))  # Output: <class 'int'>


# 8. - COMMENTI - I commenti sono utilizzati per aggiungere spiegazioni o note al codice
# e non vengono eseguiti dal programma utilizzando il simbolo (#) per i commenti su una singola riga,
# mentre per i commenti multilinea si possono utilizzare le tripla virgolette (''' ''' o """ """)
# anche se in realtà queste ultime sono stringhe multilinea che non vengono assegnate a nessuna variabile,
# e quindi vengono ignorate dal programma.


# 8. OUTPUT LA FUNZIONE PRINT() - La funzione print() rappersenta il modo più semplice e diretto per produrre
# output in Python. Permette di visualizzare testo o valori durante l esucuzione del programma ed è uno strumento
#fondamentale, sia nelle fasi iniziali di apprendimento sia nello sviluppo reale. E' possibile utilizzare print()
# tutte le volte che lo si desidera:

print("Ciao, mondo!")  # Output: Ciao, mondo!
print("Il risultato di 2 + 3 è:", 2 + 3)  # Output: Il risultato di 2 + 3 è: 5
print("La somma di 10 e 20 è:", 10 + 20)

# è possibile stampare più valori separati da virgole, e print() li visualizzerà con uno spazio tra di essi:

name = "Alice"
age = 30    
print("Il nome è", name, "e l'età è", age)  # Output: Il nome è Alice e l'età è 30

#il testo deve sempre essere racchiuso tra virgolette.E' possibile utilizzare sia le virgolette doppie che qiuelle singole,
#senza differenze funzionali:

print('Ciao, mondo!')  # Output: Ciao, mondo!
print("Ciao, mondo!")  # Output: Ciao, mondo!

#se il testo non viene racchiuso tra le virgolette, Python interpreta ciò che e scritto come docice
#e genera errore:

#print(Ciao, mondo!)  # Output: NameError: name 'Ciao' is not defined

#ogni chiamata a print() termina con un ritorno a capo. Questo significa che ogni output viene stampato su nuova riga.
# è possibile modificare questo comportamento utilizzando l'argomento end, che specifica cosa viene stampato alla fine dell'output.

print("Ciao mondo!", end="")  # Output: Ciao, (senza andare a capo)
print("questa frase continua sulla stessa riga.")  # Output: questa frase continua sulla stessa riga.

# La funzione print()non è limitata alla stampa di un singolo dato. E' possibile stampare più valori 
# dello stesso comando attraverso due modalità principali: l'utilizzo della (,) o dell'operator e (+).
#quando si utilizzano le virgole, è possibile passare più argomenti separati e poi Python si occuperà di
#convertirli in stringa e di separarli con uno spazio:

name = "Alice"
age = 30
print("Nome:", name, "Età:", age)  # Output: Nome: Alice Età: 30

#questo approccio è semplice e sicuro, perche non richiede conversioni esplicite e gestisce automaticamente la formattazione. 
# Tuttavia, se si utilizza l'operatore + per concatenare stringhe, è necessario assicurarsi che tutti gli elementi siano stringhe,
# altrimenti si otterrà un errore:

name = "Alice Rossi"
age = 30
print("Nome: " + name + " Età: " + str(age))  # Output: Nome: Alice Rossi Età: 30

# in questo caso, è necessario convertire l'età in stringa utilizzando str(age) per evitare un errore di tipo.


# 9. CASTING: CONVERSIONE DEI TIPI - Python è un linguaggio orientato agli oggetti ed utilizza funzioni costruttrici per
# definire  e convertire i tipi. Le funzioni di casting più comuni sono:
# - int(): converte un valore in un numero intero (int), nel caso dei numeri con decimali, la conversione non arrotonda, 
#          ma elimina la parte decimale.
# - float(): converte un valore in un numero in virgola mobile (float), molto utile per operazioni che richiedono maggiore
#            precisone numerica.
# - str(): converte un valore in una stringa (str), utile per la visualizzazione o quando si desidera trattare un numero come testo.
# - bool(): converte un valore in un booleano (bool),in pratica segue una logica molto importante valuta se un valore bè vuoto o non vuoto.
#           Valuta come False i seguenti valori: None, False, 0, 0.0, 0j, stringa vuota (''), lista vuota ([]), tupla vuota (()),
#           dizionario vuoto ({}), set vuoto (set()). Esempi:

values = []

if values:
    print("La lista contiene elementi.")
else:
    print("La lista è vuota.")  # Output: La lista è vuota.
    
        
# Esempi di casting:
x = 10.5
y = int(x)  # Converte il float in un intero (troncamento)
print(y)  # Output: 10
z = str(x)  # Converte il float in una stringa
print(z)  # Output: '10.5'
is_positive = bool(x)  # Converte il float in un booleano (True se x è diverso da 0)
print(is_positive)  # Output: True


# I principali errori di casting includono:
# - ValueError: si verifica quando si tenta di convertire un valore che non è compatibile con il tipo
#               di destinazione, ad esempio, convertire una stringa che non rappresenta un numero in un intero.

#age = 32
#print("Età: " + age)  # Output: TypeError: can only concatenate str (not "int") to str

# - TypeError: si verifica quando si tenta di eseguire un'operazione su tipi incompatibili, ad esempio,
#               concatenare una stringa con un numero senza effettuare la conversione appropriata.
#               In questo caso, è necessario convertire l'età in stringa utilizzando str(age) per evitare un errore di tipo.


# 10. TIPI BUILT-IN - Oltre ai tipi fondamentali come int, float, complex, str e bool, Python offre una vasta gamma di tipi built-in 
# che sono pronti all'uso e forniscono funzionalità aggiuntive. Alcuni dei tipi built-in più comuni includono:
# - list: rappresenta una collezione ordinata e mutabile di elementi, delimitata da parentesi quadre [].
# - tuple: rappresenta una collezione ordinata e immutabile di elementi, delimitata da parentesi tonde ().
# - dict: rappresenta una collezione di coppie chiave-valore, delimitata da parentesi graffe {}.
# - set: rappresenta una collezione non ordinata di elementi unici, delimitata da parentesi graffe {} o dalla funzione set().
# - frozenset: rappresenta una collezione non ordinata di elementi unici, simile a set ma immutabile, creata con la funzione frozenset().
# - range: rappresenta una sequenza di numeri interi, spesso utilizzata nei cicli for, creata con la funzione range().
# - bytes: rappresenta una sequenza immutabile di byte, utilizzata per dati binari, creata con la funzione bytes() o con stringhe prefissate da b''.
# - bytearray: rappresenta una sequenza mutabile di byte, utilizzata per dati binari, creata con la funzione bytearray() o con stringhe prefissate da b''.
# - memoryview: rappresenta una vista sui dati di un oggetto bytes o bytearray, utilizzata per manipolare i dati binari senza copiarli, creata con la funzione memoryview().
# - NoneType: rappresenta il tipo dell'oggetto None, che indica l'assenza di un valore o un valore nullo, ed è rappresentato dalla parola chiave None.
# - Ellipsis: rappresenta un oggetto speciale utilizzato principalmente nelle operazioni di slicing avanzate, ed è rappresentato dai tre punti (...).
# - function: rappresenta un blocco di codice riutilizzabile che può essere chiamato con argomenti, creato con la parola chiave def o lambda.
# - class: rappresenta un modello per creare oggetti che incapsulano dati e comportamenti, creato con la parola chiave class.
# - module: rappresenta un file di codice Python che può essere importato e utilizzato in altri script, creato con la parola chiave import.
# - object: rappresenta la classe base di tutti gli oggetti in Python, da cui derivano tutte le altre classi e tipi.
# - complex: rappresenta numeri complessi, formati da una parte reale e una parte immaginaria, creati con la funzione complex() o con la notazione a + bj.  
# - none: rappresenta l'assenza di un valore o un valore nullo, ed è rappresentato dalla parola chiave None. A differenza di altri linguaggi
#         che utilizzano valori speciali come null o undefined, Python utilizza None per indicare l'assenza di un valore, ed è un oggetto speciale che 
#         rappresenta il concetto di "nullità" o "vuoto".
# ESEMPIO: 
value = None  # Assegna il valore None a una variabile
print(value)  # Output: None
print(type(value))  # Output: <class 'NoneType'> #se vogliamo verificare il tipo, possiamo utilizzare la funzione type()
# come null o undefined, Python utilizza None per indicare l'assenza di un valore, ed è un oggetto speciale che rappresenta il concetto di "nullità" o "vuoto".
# - hashable: rappresenta oggetti che possono essere utilizzati come chiavi in un dizionario o come elementi in un set, e devono implementare il metodo __hash__() e il metodo __eq__() per garantire l'unicità.
# - non hashable: rappresenta oggetti che non possono essere utilizzati come chiavi in un dizionario o come elementi in un set, e non implementano il metodo __hash__() o il metodo __eq__() in modo appropriato.

# oltre ai tipi built-in forniti dal linguaggio, Python consente inoltre di definire nuovi tipi personalizzati attraverso la programmazione
#orientata agli oggetti, permettendodi modellare strutture dati e comportamenti specifici del dominuio applicativo.



# 11. VALORE NONE E TIPO NONE TYPE - Nel panorama dei tipi di Python esiste un valore che non rappresenta un dato nel senso 
#tradizionale, ma piuttosto l assenza di un dato: None ( come costante esplicita e ben definita, con un significato preciso e 
#  coerente: indicare che un valore non è presente, non è stato ancora assegnato oppure nn ha senso nel contesto corrente).
# Dal punto di vista del tipo, None appartiene a NoneType, che ammette una sola istanza possibile cioè None.
# E possibile assegnare None esplicitamente il valore None ad una variabile per indicare che al momento non contiene un valore significativo

value = None  # Assegna il valore None a una variabile
print(value)  # Output: None

#in questo codice stiamo dichiarando in modo esplicito che la variabile esiste, ma non è ancora valorizzata con un contenuto utile, 
# per verificare il tipo, possiamo utilizzare la funzione type():

value = None
print(type(value))  # Output: <class 'NoneType'>

# in python non si utilizza l'operatore di uguaglianza (==) per confrontare se una variabile è None,
# ma si utilizza l'operatore is, che verifica l'identità dell'oggetto:

result = None
if result is None:
    print("La variabile result è None.")  # Output: La variabile result è None.
else:
    print("La variabile result ha un valore diverso da None.")
    
#allo stesso modo possiamo utilizzare la forma negativa, utilizzando l'operatore is not:

result = None
if result is not None:
    print("La variabile result ha un valore diverso da None.")  
else:
    print("La variabile result è None.")  # Output: La variabile result è None.
    

# quando viene utilizzato in un contesto booleano, None viene valutato come False.

print(bool(None))  # Output: False


# In Python se una funzione non restituisce esplicitamente un valore tramite return, il valore restituito è 
# automaticamente None:

def my_function():
    value = 5
    
result = my_function()
print(result)  # Output: None


# 12. DATI HASHABLE E NON HASHABLE - dire che un oggetto è hashable significa che puo eseere trasformato in un valore
# numerico stabile, chiamato hash, che lo rappresenta in modo coerente nel tempo (viene utilizzato per gestire 
# strutture come dizionari e set).
# Python mette a disposiione la funzione hash(), che restituisce un numero intero
# associato  a uno oggetto.
value = "Mario Rossi"
print(hash(value))  # Output: un numero intero che rappresenta l'hash della stringa "Mario Rossi"
 
# un oggetto è hashable quando soddisfa due condizioni:
# 1. Deve avere un valore immutabile: il contenuto dell'oggetto non deve cambiare nel tempo.
# 2. Deve avere il suo hash costante

text = "mario rossi"
print(hash(text))  # Output: un numero intero che rappresenta l'hash della stringa "mario rossi"
value = 3.14;
print(hash(value))  # Output: un numero intero che rappresenta l'hash del numero 3.14
data = (1, 2, 3),
print(hash(data))  # Output: un numero intero che rappresenta l'hash della tupla (1, 2, 3)

# le stringhe, i numeri interi e decimali, i booleani e le tuple sono hashable. possono essere 
# utilizzati come chiavi nei dizionari o come elementi nei set:

data = {
    "nome": "Mario Rossi",
    "età": 30,
    "città": "Roma  "
}
print(data)

# un oggetto non è hazshable quando non soddisfa una o entrambe le condizioni sopra menzionate. 
# Gli oggetti mutabili, come le liste, i dizionari e gli insiemi, non sono hashable
# perché il loro contenuto può cambiare nel tempo, rendendo l'hash instabile:

#my_list = [1, 2, 3]
#another_list = [1, 2, 3]
#nested_list = [1, 2, [3, 4]]
#my_dict = {"a": 1, "b": 2}
#my_set = {1, 2, 3}
#print(hash(my_list))  # Output: TypeError: unhashable type: 'list
#print(hash(another_list))  # Output: TypeError: unhashable type: 'list'
#print(hash(nested_list))  # Output: TypeError: unhashable type: 'list'
#print(hash(my_dict))  # Output: TypeError: unhashable type: 'dict'
#print(hash(my_set))  # Output: TypeError: unhashable type: 'set'

# tutti questi esempi generano errore  perché le liste, i dizionari e i set
# sono mutabili e quindi non hashable.
#
 #le Tuple sono hashable solo se contengono elementi hashable.
 #Se una tupla contiene un elemento non hashable, come una lista o un dizionario, 
 # allora l'intera tupla diventa non hashable:
 
 
value = (1, 2, [3, 4])  # Tupla contenente una lista
#print(hash(value))  # Output: TypeError: unhashable type: 'list'

# 13. TUTTO E' UN OGGETTO - In Python, tutto è considerato un oggetto, inclusi numeri, stringhe, funzioni 
# e persino classi. ogni volta che crei una variabile stai creando un riferimento a un oggetto
# in memoria. Ogni oggetto Python è caratterizzato da 3 proprietà fondamentali:
# a) Identità: ogni oggetto ha un'identità unica, che può essere ottenuta utilizzando la funzione id().
# b) Tipo: ogni oggetto appartiene a una classe o tipo specifico, che può essere verificato utilizzando la funzione type().
# c) Valore: ogni oggetto ha un valore associato, che rappresenta il contenuto effettivo dell'oggetto. 
# Il valore può essere modificato per gli oggetti mutabili, mentre rimane costante per gli oggetti immutabili.

n =10 
print(id(n))  # Output: un numero intero che rappresenta l'identità dell'oggetto n
print(type(n))  # Output: <class 'int'> (il tipo dell'oggetto n)

#in questo caso il numero 10 no è solo un valore letterale ma un'istanza della classe int. e quindi
# creare un numero utilizzando il costruttore:

n = int(10)
print(n)  # Output: 10

# N:B: - In Python a differenza di altri linguaggi come Java, C++ o C#, è possibile notare 
# l'assenza della parola chiane new nella costruzione degli oggetti. In Python, per istanziare un oggetto
# basta infatti chiamare la classe come se fosse una funzione:
# - n = int(10)  # Crea un oggetto di tipo int con valore 10
# - myList = list()  # Crea un oggetto di tipo list vuoto
# - myObject = MyClass()  # Crea un oggetto di tipo MyClass (definita dall'utente)
# Dato che 10 è un oggetto e un istanza di una classe , possiede a tutti gli effetti dei metodi e degli attributi.

n = 10
print(n.bit_length())  # Output: 4 (numero di bit necessari per rappresentare il numero 10 in binario)  
print(n.real)  # Output: 10 (parte reale del numero 10)

# 14. VARIABILI COME ETICHETTE - In Python una variabile non contiene direttamente un valore, ma è un riferimento a un oggetto, 
# seguendo la logica dei puntatori Quando scrivi qualcosa come x = 1000, python crea un oggetto di tipo int con valore 
# 1000 e applica l'etichetta x a quell'oggetto. Se successivamente scrivi y = x, non stai copiando il valore 1000,
# ma staisemplicemente attaccando una seconda etichetta (y) allo stesso identico oggetto in memoria.
# Ora x e y si riferiscono allo stesso oggetto in  memoria. Se successivamente si modifica il riferimento di x in x = 20 punterà
# a un nuovo oggetto, mentre b continuerà a riferirsi al valore precedente.


# 15. MUTABILITA' E IMMUTABILITA' - gLI OGGETTIIMMUTABILI (int, float, str, tuple, bool) una volta creti non possono 
# variare il loro valore, ovvero non possono essere modificati:

text = "Ciao"
new_text = text.upper()  # Crea una nuova stringa in maiuscolo
print(text)  # Output: Ciao (la stringa originale rimane invariata)

# Gli oggetti mutabili (list, dict, set) possono invece essere modificati dopo la loro creazione senza cambiare il loro indirizzo di memoria:

values = [1, 2, 3]
values.append(4)  # Aggiunge un elemento alla lista
print(values)  # Output: [1, 2, 3, 4] (la lista originale è stata modificata)
# questo contesto ha tre implicazioni profonde sulle prestazioni  e sulla gestione di memoria:
# a) INTEGER INTERNING - Python ottimizza la gestione della memoria per gli interi piccoli (di solito tra -5 e 256)
# utilizzando un meccanismo chiamato "interning". Ogni volta che usi ad esempio il numero 10 punti sempre 
# allo stesso oggetto pre-esistente:

x = 256
y = 256
print(x is y)  # Output: True (x e y puntano allo stesso oggetto in memoria) 

a = 257
b = 257
print(a is b)  # Output: False (a e b puntano a oggetti distinti in memoria)

# l'operatore is verifica se due variabili puntano allo stesso oggetto in memoria, 
# mentre l'operatore == verifica se i valori sono uguali.

# b) REFERENCE COUNTING NEL GARBAGE COLLECTOR - Python utilizza un sistema di conteggio dei riferimenti per gestire la memoria.
# Ogni oggetto tiene traccia di quante variabili o riferimenti puntano ad esso. Quando il conteggio dei riferimenti di un oggetto
# scende a zero, significa che non ci sono più variabili che lo utilizzano,
# e quindi la memoria occupata da quell'oggetto può essere liberata automaticamente dal garbage collector.

import sys

a = [1, 2, 3] # Crea una lista
print(sys.getrefcount(a))  # Output: 2 (il conteggio dei riferimenti include il riferimento temporaneo passato a getrefcount)

b = a  # Aggiunge un nuovo riferimento all'oggetto
print(sys.getrefcount(a))  # Output: 3 (a, b e il riferimento temporaneo passato a getrefcount)
# ogni oggetto mantiene un conteggio di riferimenti attivi. Quando questo conteggio raggiunge zero, loggetto
# viene automaticamente rimosso dalla memoria. Nel codice:
# - la lista viene inizialnmente referenziata da a;
# - successivamente viene referenziata anche da b;
# - eliminando entrambe le variabili la lista non è più accessibile;
# - il conteggio dei riferimenti scende a zero e il garbage collector libera la memoria occupata  dalla lista.
# N.B.: - il saystem.getrefcount() restituisce un valore maggiore di quello atteso perché include anche il riferimento
# temporaneo passato alla funzione stessa.
# c) GARBAGE COLLECTION E RIFERIMENTI CIRCOLARI - Il meccanismo di reference counting è molto efficiente, mma presenta 
# un limite non è in grado di gestire automaticamente i riferimenti circolari( si verifica quando due o più oggetti si referenziano a vicenda
# mantenendo il conteggio dei riferimenti maggiore di zero anche se non sono più accessibili dal programma principale). 

a = []
b = []
a.append(b)  # a contiene un riferimento a b
b.append(a)  # b contiene un riferimento a a (creando un riferimento circolare)
# anche eliminando le variabili de a e b, il conteggio dei riferimenti non scende a zero, quindi gli oggetti rimangono in memoria.

# 16. FUNZIONI COME OGGETTI  - Dato che anche le funzioni sono oggetti, possono essere passate come argomenti ad
# altre funzioni o memorizzate in liste, rendendo Python un linguaggio estremamente potente per la programmazione funzionale. Ad esempio, è possibile definire una funzione che accetta un'altra funzione come parametro e la invoca al suo interno:

def greet(name):
    return f"Ciao, {name}!"

actions = [greet, str.upper, len]  # memorizziamo la funzione greet, il metodo upper delle stringhe e la funzione len in una lista

print(actions[0]("Alice"))  # Output: Ciao, Alice!
print(type(greet))  # Output: <class 'function'>




