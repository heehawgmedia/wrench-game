import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 48) / 4;

const ICONS = [
  'wrench',
  'build',
  'car-sport',
  'speedometer',
  'cart',
  'fitness',
  'hammer',
  'pulse',
];

function shuffle(array: string[]) {
  return array
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

export default function App() {
  const [cards, setCards] = useState<Array<{ id: number; icon: string; flipped: boolean; matched: boolean }>>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);

  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    const pairs = [...ICONS, ...ICONS];
    const shuffled = shuffle(pairs).map((icon, idx) => ({
      id: idx,
      icon,
      flipped: false,
      matched: false,
    }));
    setCards(shuffled);
    setFlipped([]);
    setMoves(0);
    setMatches(0);
  };

  const handlePress = (idx: number) => {
    if (flipped.length === 2) return;
    if (cards[idx].flipped || cards[idx].matched) return;

    const newCards = [...cards];
    newCards[idx].flipped = true;
    setCards(newCards);
    const newFlipped = [...flipped, idx];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      if (cards[first].icon === cards[second].icon) {
        // Match
        setTimeout(() => {
          const matchedCards = [...cards];
          matchedCards[first].matched = true;
          matchedCards[second].matched = true;
          setCards(matchedCards);
          setFlipped([]);
          setMatches(m => {
            const newMatches = m + 1;
            if (newMatches === ICONS.length) {
              Alert.alert('You Win!', `You completed the puzzle in ${moves + 1} moves.`, [{ text: 'Play Again', onPress: startNewGame }]);
            }
            return newMatches;
          });
        }, 300);
      } else {
        // No match
        setTimeout(() => {
          const resetCards = [...cards];
          resetCards[first].flipped = false;
          resetCards[second].flipped = false;
          setCards(resetCards);
          setFlipped([]);
        }, 800);
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <Text style={styles.title}>Wrench Match</Text>
        <View style={styles.stats}>
          <Text style={styles.stat}>Moves: {moves}</Text>
          <Text style={styles.stat}>Matches: {matches}/{ICONS.length}</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {cards.map((card, idx) => (
          <TouchableOpacity
            key={card.id}
            style={[styles.card, card.flipped && styles.cardFlipped]}
            onPress={() => handlePress(idx)}
            disabled={card.flipped || card.matched}
          >
            {card.flipped || card.matched ? (
              <Ionicons name={card.icon as any} size={32} color="#F97316" />
            ) : (
              <Ionicons name="card" size={32} color="#374151" />
            )}
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.resetButton} onPress={startNewGame}>
        <Text style={styles.resetText}>New Game</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F97316',
    marginBottom: 8,
  },
  stats: {
    flexDirection: 'row',
    gap: 24,
  },
  stat: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 32,
  },
  card: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    borderRadius: 12,
    backgroundColor: '#1F2937',
    borderWidth: 2,
    borderColor: '#374151',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardFlipped: {
    borderColor: '#F97316',
    backgroundColor: '#111827',
  },
  resetButton: {
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#F97316',
    borderRadius: 8,
  },
  resetText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
