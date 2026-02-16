import { StyleSheet, View } from 'react-native';

import { Text, View as ThemedView } from '@/components/Themed';
import Colors from '@/constants/Colors';

const today = new Date();

export default function HomeScreen() {
  const dateString = today.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <ThemedView style={styles.screen}>
      {/* Top hero area */}
      <View style={styles.hero}>
        <View style={styles.heroHeaderRow}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitial}>J</Text>
          </View>
        </View>

        <View style={styles.heroTextBlock}>
          <Text style={styles.greeting}>Good Morning, Jasnain</Text>
          <Text style={styles.dateText}>{dateString}</Text>
        </View>
      </View>

      {/* Content cards */}
      <View style={styles.cardsRow}>
        <View style={[styles.smallCard, styles.smallCardToday]}>
          <Text style={styles.smallCardLabel}>Today's Deliveries</Text>
          <Text style={styles.smallCardValue}>0 orders</Text>
          <Text style={styles.smallCardTag}>Today</Text>
        </View>
        <View style={[styles.smallCard, styles.smallCardPending]}>
          <Text style={styles.smallCardLabel}>Pending Orders</Text>
          <Text style={styles.smallCardValue}>0 pending</Text>
          <Text style={styles.smallCardTag}>Overview</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <Text style={styles.sectionLink}>View All</Text>
      </View>
      <View style={styles.activityCard}>
        <Text style={styles.activityEmpty}>No activity yet. Add your first order from the center tab.</Text>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  hero: {
    backgroundColor: '#fdf8f1',
    borderRadius: 24,
    padding: 20,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 6,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#f3dfc8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5c3621',
  },
  heroTextBlock: {
    marginTop: 16,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: '#5c3621',
  },
  dateText: {
    marginTop: 4,
    fontSize: 13,
    color: '#7c6452',
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  smallCard: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  smallCardToday: {
    backgroundColor: '#f3dfc8',
  },
  smallCardPending: {
    backgroundColor: '#f2cbc6',
  },
  smallCardLabel: {
    fontSize: 13,
    color: '#5c3621',
  },
  smallCardValue: {
    marginTop: 6,
    fontSize: 18,
    fontWeight: '700',
    color: '#5c3621',
  },
  smallCardTag: {
    marginTop: 6,
    fontSize: 11,
    color: '#7c6452',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#3a2517',
  },
  sectionLink: {
    fontSize: 13,
    color: Colors.light.tint,
  },
  activityCard: {
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#fdf8f1',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  activityEmpty: {
    fontSize: 14,
    color: Colors.light.muted,
  },
});
