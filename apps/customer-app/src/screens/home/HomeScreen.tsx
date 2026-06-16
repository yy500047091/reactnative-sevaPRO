import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { colors } from '../../theme';
import axios from 'axios';

const categories = [
  { id: 'plumbing', name: '🔧 Plumbing', price: '₹199' },
  { id: 'electrical', name: '⚡ Electrical', price: '₹149' },
  { id: 'cleaning', name: '🧹 Cleaning', price: '₹299' },
  { id: 'ac_repair', name: '❄️ AC Service', price: '₹349' },
  { id: 'salon', name: '✂️ Haircut/Salon', price: '₹120' },
  { id: 'gardening', name: '🌿 Gardening', price: '₹249' },
];

export default function HomeScreen({ navigation }: any) {
  const user = useSelector((state: RootState) => state.auth.user);
  const [activeBooking, setActiveBooking] = useState<any>(null);

  // Poll for active bookings matching customerId
  useEffect(() => {
    const fetchActiveBooking = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/bookings/customer', {
          headers: { Authorization: `Bearer ${user?.phone}` }, // simulated auth bypass/lookup
        });
        const active = response.data.bookings.find((b: any) =>
          ['confirmed', 'worker_assigned', 'en_route', 'arrived', 'in_progress'].includes(b.status)
        );
        setActiveBooking(active);
      } catch (err) {
        console.log('Error fetching active bookings:', err);
      }
    };

    fetchActiveBooking();
    const timer = setInterval(fetchActiveBooking, 10000);
    return () => clearInterval(timer);
  }, [user]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.locationLabel}>📍 Service Area</Text>
          <Text style={styles.locationText}>Sector 62, Noida, India</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name ? user.name[0] : 'U'}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner greeting */}
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeTitle}>Hello, {user?.name || 'Customer'} 👋</Text>
          <Text style={styles.welcomeSubtitle}>What service do you need today?</Text>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            placeholder="Search for plumbing, cleaning, salon..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
        </View>

        {/* Category Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Home Services Categories</Text>
          <View style={styles.grid}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={styles.card}
                onPress={() =>
                  navigation.navigate('BookingFlow', {
                    serviceId: cat.id,
                    subServiceId: `${cat.id}_standard`,
                  })
                }
              >
                <Text style={styles.cardIcon}>{cat.name}</Text>
                <Text style={styles.cardPrice}>Starts from {cat.price}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Active Promos */}
        <View style={styles.promoContainer}>
          <Text style={styles.promoTitle}>Promo Offers</Text>
          <View style={styles.promoBanner}>
            <Text style={styles.promoText}>🎉 Get ₹100 Flat discount on your first booking! Code: WELCOME100</Text>
          </View>
        </View>
      </ScrollView>

      {/* Floating Active Booking Footer */}
      {activeBooking && (
        <View style={styles.activeBookingOverlay}>
          <View style={styles.activeBookingInfo}>
            <Text style={styles.activeBookingTitle}>Active Service: {activeBooking.serviceId.toUpperCase()}</Text>
            <p style={styles.activeBookingStatus}>
              Status: {activeBooking.status.replace('_', ' ').toUpperCase()}
            </p>
          </View>
          <TouchableOpacity
            style={styles.trackButton}
            onPress={() => navigation.navigate('LiveTracking', { bookingId: activeBooking._id })}
          >
            <Text style={styles.trackButtonText}>Track Live GPS</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    height: 70,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  locationLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#94A3B8',
    textTransform: 'uppercase',
  },
  locationText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100, // Safe padding for active booking card
  },
  welcomeContainer: {
    marginTop: 24,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    marginTop: 20,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
  },
  section: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    width: '47%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIcon: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  cardPrice: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: 'bold',
    marginTop: 8,
  },
  promoContainer: {
    marginTop: 28,
  },
  promoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 12,
  },
  promoBanner: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    borderRadius: 12,
    padding: 16,
  },
  promoText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: 'bold',
    lineHeight: 18,
  },
  activeBookingOverlay: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  activeBookingInfo: {
    flex: 1,
    marginRight: 10,
  },
  activeBookingTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  activeBookingStatus: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 2,
  },
  trackButton: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  trackButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
