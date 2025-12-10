import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View, Image } from 'react-native';
import { Provider as PaperProvider, Card, Text, Button, ActivityIndicator, Title, Paragraph } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import axios from 'axios';

// --- 1. Nova Tipagem (Baseada no iTunes) ---
interface ItunesSong {
  trackId: number;
  artistName: string;
  trackName: string;
  collectionName: string;
  artworkUrl100: string; // Imagem da capa
  previewUrl: string;    // Trecho da música
  primaryGenreName: string;
}

// --- Tela 1: Home (Lista de Músicas) ---
function HomeScreen({ navigation }: any) {
  const [songs, setSongs] = useState<ItunesSong[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // URL da API do iTunes filtrando por Doja Cat
    const url = 'https://itunes.apple.com/search?term=Doja+Cat&media=music&entity=song&limit=20';

    axios.get(url)
      .then(response => {
        // O iTunes retorna os dados dentro de um objeto chamado "results"
        setSongs(response.data.results); 
        setLoading(false);
      })
      .catch(error => {
        console.error("Erro ao buscar músicas:", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator animating={true} size="large" color="#E91E63" />
        <Text style={{marginTop: 10}}>Carregando playlist...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {songs.map((song) => (
        <Card key={song.trackId} style={styles.card}>
          {/* Capa do Álbum */}
          <Card.Cover source={{ uri: song.artworkUrl100 }} />
          
          <Card.Title 
            title={song.trackName} 
            subtitle={song.artistName} 
            titleStyle={{ fontWeight: 'bold' }}
          />
          
          <Card.Actions>
            <Button 
              mode="contained" 
              buttonColor="#E91E63" // Rosa estilo Doja Cat
              onPress={() => navigation.navigate('Details', { songData: song })}
            >
              Ver Detalhes
            </Button>
          </Card.Actions>
        </Card>
      ))}
    </ScrollView>
  );
}

// --- Tela 2: Detalhes da Música ---
function DetailsScreen({ route, navigation }: any) {
  const { songData } = route.params as { songData: ItunesSong };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card style={styles.card}>
        <Card.Cover source={{ uri: songData.artworkUrl100.replace('100x100', '600x600') }} /> 
        {/* Truque: Trocamos 100x100 por 600x600 na URL para pegar imagem em alta resolução */}
        
        <Card.Title title={songData.trackName} subtitle={songData.artistName} />
        
        <Card.Content>
          <Title style={{marginTop: 10}}>Álbum</Title>
          <Paragraph>{songData.collectionName}</Paragraph>

          <Title style={{marginTop: 10}}>Gênero</Title>
          <Paragraph>{songData.primaryGenreName}</Paragraph>
        </Card.Content>

        <Card.Actions style={{ marginTop: 20 }}>
          <Button mode="outlined" textColor="#E91E63" onPress={() => navigation.goBack()}>
            Voltar para Lista
          </Button>
        </Card.Actions>
      </Card>
    </ScrollView>
  );
}

// --- Configuração da Navegação ---
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{
          headerStyle: { backgroundColor: '#E91E63' },
          headerTintColor: '#fff',
        }}>
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ title: 'Doja Cat Hits' }} 
          />
          <Stack.Screen 
            name="Details" 
            component={DetailsScreen} 
            options={{ title: 'Detalhes da Faixa' }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fce4ec', // Fundo rosado claro
    padding: 10,
  },
  card: {
    marginBottom: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    elevation: 4, // Sombra no Android
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});