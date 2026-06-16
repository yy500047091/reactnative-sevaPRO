import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Switch,
  Modal,
  Alert,
} from 'react-native';
import axios from 'axios';
//import { colors } from '../theme'; // Assuming standard theme variables matching customer

export default function DashboardScreen({ navigation }: any) {
  const [isOnline, setIsOnline] = useState(false);
  const [earnings, setEarnings] = useState({ today: 1840, week: 11450, month: 48900 });
  const [stats, setStats] = useState({ completed: 24, rating: 4.8 });
  const [incomingJob, setIncomingJob] = useState<any>(null);
  const [countdown, setCountdown] = useState(30);

  // Poll for incoming job dispatches
  useEffect(() => {
    if (!isOnline) return;

    const checkForJobs = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/workers/dashboard', {
          headers: { Authorization: `Bearer +919123456789` }, // Simulated worker lookup phone
        });
        
        // If an active/assigned booking is waiting confirmation
        if (response.data.activeJobs && response.data.activeJobs.length > 0) {
          const job = response.data.activeJobs[0];
          if (job.status === 'worker_assigned' && !incomingJob) {
            setIncomingJob(job);
            setCountdown(30);
          }
        }
      } catch (err) {
        console.log('Error looking for job dispatch:', err);
      }
    };

    const interval = setInterval(checkForJobs, 5000);
    return () => clearInterval(interval);
  }, [isOnline, incomingJob]);

  // Countdown timer for incoming jobs
  useEffect(() => {
    if (!incomingJob) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setIncomingJob(null);
          Alert.alert('Request Timeout', 'The job request timed out and was reassigned.');
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [incomingJob]);

  const handleAcceptJob = () => {
    const job = incomingJob;
    setIncomingJob(null);
    navigation.navigate('ActiveJob', { bookingId: job._id });
  };

  const handleDeclineJob = () => {
    setIncomingJob(null);
    Alert.alert('Declined', 'Job request declined.');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Partner Dashboard</Text>
          <Text style={styles.subtext}>Amit Sharma • Plumber</Text>
        </View>
        <View style={styles.toggleRow}>
          <Text style={[styles.statusText, { color: isOnline ? '#10B981' : '#64748B' }]}>
            {isOnline ? 'Online' : 'Offline'}
          </Text>
          <Switch
            value={isOnline}
            onValueChange={setIsOnline}
            trackColor={{ false: '#CBD5E1', true: '#A7F3D0' }}
            thumbColor={isOnline ? '#10B981' : '#94A3B8'}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Earnings Card */}
        <View style={styles.earningsCard}>
          <Text style={styles.cardHeader}>Today's Payout Earnings</Text>
          <Text style={styles.earningsText}>₹{earnings.today}</Text>
          <View style={styles.divider} />
          <View style={styles.statsRow}>
            <View>
              <Text style={styles.statsLabel}>This Week</Text>
              <Text style={styles.statsVal}>₹{earnings.week}</Text>
            </View>
            <View>
              <Text style={styles.statsLabel}>Jobs Done</Text>
              <Text style={styles.statsVal}>{stats.completed}</Text>
            </View>
            <View>
              <Text style={styles.statsLabel}>Rating</Text>
              <Text style={styles.statsVal}>⭐ {stats.rating}</Text>
            </View>
          </View>
        </View>

        {/* Status Prompt */}
        {!isOnline && (
          <View style={styles.statusPrompt}>
            <Text style={styles.promptText}>💡 Toggle online switch to start receiving job requests nearby.</Text>
          </View>
        )}

        {/* History Preview */}
        <View style={styles.recentJobsContainer}>
          <Text style={styles.sectionTitle}>Recent Completed Bookings</Text>
          <View style={styles.jobHistoryRow}>
            <View>
              <p style={styles.jobTitle}>Standard Leak Repair</p>
              <p style={styles.jobTime}>Yesterday, 03:00 PM</p>
            </View>
            <Text style={styles.jobEarning}>+ ₹450</Text>
          </View>
        </View>
      </ScrollView>

      {/* Incoming Job Modal */}
      {incomingJob && (
        <Modal transparent animationType="slide" visible={!!incomingJob}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.incomingLabel}>⚡ Incoming Job Request</Text>
                <Text style={styles.countdownRing}>{countdown}s</Text>
              </View>

              <View style={styles.jobDetails}>
                <Text style={styles.jobServiceTitle}>{incomingJob.serviceId.toUpperCase()}</Text>
                <Text style={styles.jobSubService}>{incomingJob.subServiceId.replace('_', ' ')}</Text>
                <Text style={styles.jobDistance}>📍 Sector 62 (1.4 km away)</Text>
                <Text style={styles.estimatedPayout}>Estimated Earning: ₹{incomingJob.pricing.total - 100}</Text>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.declineBtn} onPress={handleDeclineJob}>
                  <Text style={styles.declineText}>Decline</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.acceptBtn} onPress={handleAcceptJob}>
                  <Text style={styles.acceptText}>Accept Job</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subtext: {
    fontSize: 12,
    color: '#64748B',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollContainer: {
    padding: 24,
  },
  earningsCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  cardHeader: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  earningsText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: 'bold',
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statsLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  statsVal: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statusPrompt: {
    marginTop: 24,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#E0E7FF',
    borderRadius: 12,
    padding: 16,
  },
  promptText: {
    color: '#4F46E5',
    fontSize: 12,
    fontWeight: 'bold',
    lineHeight: 18,
  },
  recentJobsContainer: {
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
  },
  jobHistoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
  },
  jobTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  jobTime: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  jobEarning: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#10B981',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  incomingLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  countdownRing: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4F46E5',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  jobDetails: {
    marginVertical: 24,
  },
  jobServiceTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  jobSubService: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  jobDistance: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '600',
    marginTop: 8,
  },
  estimatedPayout: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#10B981',
    marginTop: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  declineBtn: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: 'bold',
  },
  acceptBtn: {
    flex: 1,
    height: 50,
    backgroundColor: '#10B981',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
