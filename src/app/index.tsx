import { useEffect, useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';

const API = process.env.EXPO_PUBLIC_API_URL + '/evenements';

type Evenement = { id: string; titre: string; places: number };

export default function Accueil() {
  const [liste, setListe] = useState<Evenement[]>([]);
  const [titre, setTitre] = useState('');
  const [places, setPlaces] = useState('');
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [chargement, setChargement] = useState(true);
  async function charger() {
    setChargement(true);
    setErreur('');
    try {
      const reponse = await fetch(API);
      if (!reponse.ok) throw new Error('Erreur HTTP ' + reponse.status);
      setListe(await reponse.json());
    } catch (e: any) {
      setErreur(e.message);
    }
    setChargement(false);
  }

  useEffect(() => {
    charger();
  }, []);
  async function envoyer(url: string, methode: string, corps?: object) {
    setMessage('');
    try {
      const reponse = await fetch(url, {
        method: methode,
        headers: { 'Content-Type': 'application/json' },
        body: corps ? JSON.stringify(corps) : undefined,
      });
      if (!reponse.ok) throw new Error('Erreur HTTP ' + reponse.status);
      await charger();
      return true;
    } catch (e: any) {
      setMessage(e.message);
      return false;
    }
  }
  async function ajouter() {
    const nombre = Number(places);
    if (titre.trim() === '' || places.trim() === '' || !Number.isInteger(nombre)
        || nombre < 0 || nombre > 1000) {
      setMessage('Saisir un titre et 0 à 1000 places.');
      return;
    }
    const reussi = await envoyer(API, 'POST', { titre: titre.trim(), places: nombre });
    if (reussi) {
      setTitre('');
      setPlaces('');
    }
  }

  let total = 0;
  for (const e of liste) {
    total = total + e.places;
  }

  return (
    <ScrollView style={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={styles.titre}>Événements du campus</Text>

      <TextInput style={styles.champ} placeholder="Titre" value={titre} onChangeText={setTitre} />
      <TextInput style={styles.champ} placeholder="Places" value={places}
        onChangeText={setPlaces} keyboardType="number-pad" />

      <Pressable style={styles.bouton} onPress={ajouter}>
        <Text style={styles.texteBouton}>Ajouter</Text>
      </Pressable>
      {message !== '' && <Text style={styles.erreur}>{message}</Text>}

      <Pressable style={styles.bouton} onPress={charger}>
        <Text style={styles.texteBouton}>Actualiser</Text>
      </Pressable>

      {chargement ? (
        <Text>Chargement...</Text>
      ) : erreur !== '' ? (
        <Text style={styles.erreur}>{erreur}</Text>
      ) : (
        <View>
          <Text>{liste.length} événements – {total} places</Text>
          {liste.length === 0 && <Text>Aucun événement</Text>}

          {liste.map((e) => (
            <View key={e.id} style={styles.carte}>
              <Text style={styles.nom}>{e.titre}</Text>
              <Text>{e.places} places – {e.places === 0 ? 'Complet' : 'Ouvert'}</Text>

              <View style={styles.ligne}>
                <Pressable
                  style={[styles.bouton, e.places === 0 && styles.desactive]}
                  disabled={e.places === 0}
                  onPress={() => envoyer(API + '/' + e.id, 'PATCH', { places: e.places - 1 })}>
                  <Text style={styles.texteBouton}>Réserver 1</Text>
                </Pressable>

                <Pressable style={styles.bouton}
                  onPress={() => envoyer(API + '/' + e.id, 'DELETE')}>
                  <Text style={styles.texteBouton}>Supprimer</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, padding: 16, backgroundColor: '#f2f7fd' },
  titre: { fontSize: 21, fontWeight: 'bold', color: '#00235c', marginBottom: 8 },
  champ: { backgroundColor: 'white', borderWidth: 1, borderColor: '#b5c5de', borderRadius: 8, padding: 10, marginBottom: 8 },
  bouton: { backgroundColor: '#003796', borderRadius: 8, padding: 10, marginVertical: 4 },
  texteBouton: { color: 'white', fontWeight: 'bold', textAlign: 'center' },
  desactive: { opacity: 0.45 },
  erreur: { color: '#a52020' },
  carte: { backgroundColor: 'white', borderRadius: 10, padding: 12, marginTop: 8 },
  nom: { fontWeight: 'bold', fontSize: 16 },
  ligne: { flexDirection: 'row', gap: 8 },
});