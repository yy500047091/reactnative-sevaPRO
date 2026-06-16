import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import io from 'socket.io-client';
import axios from 'axios';

export default function ActiveJobScreen({ route, navigation }: any) {
  const { bookingId } = route.params;

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('worker_assigned');
  const [customer, setCustomer] = useState<any>({ name: 'Karan Mehra', phone: '+919999911111' });
  const [otp, setOtp] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [gpsIntervalId, setGpsIntervalId] = useState<any>(null);

  // Socket setup for location streaming
  const [socket, setSocket] = useState<any>(null);

  useEffect(() => {
    const s = io('http://localhost:5000');
    setSocket(s);

    s.on('connect', () => {
      s.emit('joinRoom', `booking:${bookingId}`);
    });

    return () => {
      s.disconnect();
      if (gpsIntervalId) clearInterval(gpsIntervalId);
    };
  }, [bookingId]);

  const startGpsNavigationSim = () => {
    let mockLat = 28.5950;
    let mockLng = 77.2400;

    // Simulate moving worker coords towards customer home (Sector 62: 28.6139, 77.2090)
    const interval = setInterval(() => {
      mockLat += (28.6139 - mockLat) * 0.1;
      mockLng += (77.2090 - mockLng) * 0.1;

      if (socket) {
        socket.emit('workerLocation', {
          bookingId,
          workerId: 'w_amit_99',
          lat: Number(mockLat.toFixed(5)),
          lng: Number(mockLng.toFixed(5)),
          heading: 45,
          timestamp: Date.now(),
        });
      }
    }, 4000);

    setGpsIntervalId(interval);
    setStatus('en_route');
    Alert.alert('GPS Stream Active', 'Worker location coordinates are now broadcasting in real-time.');
  };

  const handleArrived = () => {
    setShowOtpModal(true);
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 4) {
      Alert.alert('Invalid OTP', 'Please enter a 4-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`http://localhost:5000/api/bookings/${bookingId}/verify-arrival`, {
        otp,
      }, {
        headers: { Authorization: `Bearer +919123456789` }, // simulated worker phone
      });

      setLoading(false);
      setShowOtpModal(false);
      setStatus('arrived');
      Alert.alert('Verified', 'Arrival code verified. You can now start the work.');
    } catch (err: any) {
      setLoading(false);
      const errMsg = err.response?.data?.error || 'Verification failed. Try again.';
      Alert.alert('Error', errMsg);
    }
  };

  const handleStartWork = async () => {
    setLoading(true);
    try {
      await axios.post(`http://localhost:5000/api/bookings/${bookingId}/start-work`, {}, {
        headers: { Authorization: `Bearer +919123456789` },
      });
      setLoading(false);
      setStatus('in_progress');
    } catch (err) {
      setLoading(false);
      Alert.alert('Error', 'Failed to update status.');
    }
  };

  const handleCompleteJob = async () => {
    setLoading(true);
    try {
      await axios.post(`http://localhost:5000/api/bookings/${bookingId}/complete`, {
        completionPhoto: 'https://res.cloudinary.com/serveease/image/upload/v1_proof.png',
      }, {
        headers: { Authorization: `Bearer +919123456789` },
      });

      // Clear navigation timers
      if (gpsIntervalId) clearInterval(gpsIntervalId);

      setLoading(false);
      Alert.alert('Job Completed!', 'Earnings split payouts initiated successfully!', [
        { text: 'Back to Dashboard', onPress: () => navigation.navigate('Home') }
      ]);
    } catch (err) {
      setLoading(false);
      Alert.alert('Error', 'Failed to mark job complete.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Job Tracker</Text>
          <Text style={styles.bookingId}>ID: {bookingId.substring(0, 8)}</Text>
        </View>

        {/* Customer Profile Box */}
        <View style={styles.customerCard}>
          <Text style={styles.cardLabel}>CUSTOMER DETAILS</Text>
          <Text style={styles.customerName}>{customer.name}</Text>
          <Text style={styles.customerAddress}>📍 Sector 62, Noida (Noida Area)</Text>
          <TouchableOpacity style={styles.phoneLink}>
            <Text style={styles.phoneLinkText}>📞 Masked Call: {customer.phone}</Text>
          </TouchableOpacity>
        </View>

        {/* Step indicators */}
        <View style={styles.stepperContainer}>
          <Text style={styles.stepperTitle}>Work Progression Stepper</Text>
          
          {status === 'worker_assigned' && (
            <TouchableOpacity style={styles.primaryAction} onPress={startGpsNavigationSim}>
              <Text style={styles.btnText}>Start GPS Navigation</Text>
            </TouchableOpacity>
          )}

          {status === 'en_route' && (
            <TouchableOpacity style={styles.primaryAction} onPress={handleArrived}>
              <Text style={styles.btnText}>I Have Arrived at Location</Text>
            </TouchableOpacity>
          )}

          {status === 'arrived' && (
            <TouchableOpacity style={[styles.primaryAction, styles.startBtn]} onPress={handleStartWork}>
              <Text style={styles.btnText}>Start Service Work</Text>
            </TouchableOpacity>
          )}

          {status === 'in_progress' && (
            <TouchableOpacity style={[styles.primaryAction, styles.completeBtn]} onPress={handleCompleteJob} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.btnText}>Complete Service Job</Text>}
            </TouchableOpacity>
          )}
        </View>

        {/* Verification OTP Modal overlay */}
        {showOtpModal && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Enter Arrival verification OTP</Text>
              <Text style={styles.modalSub}>Ask customer for the 4-digit code shown on their tracking screen.</Text>
              <TextInput
                style={styles.otpInput}
                keyboardType="numeric"
                maxLength={4}
                placeholder="0000"
                value={otp}
                onChangeText={setOtp}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowOtpModal(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.submitBtn} onPress={handleVerifyOtp} disabled={loading}>
                  {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>Submit</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  bookingId: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4F46E5',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  customerCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 20,
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#94A3B8',
    textTransform: 'uppercase',
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 8,
  },
  customerAddress: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  phoneLink: {
    marginTop: 16,
    backgroundColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  phoneLinkText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  stepperContainer: {
    marginVertical: 40,
    alignItems: 'center',
  },
  stepperTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 24,
  },
  primaryAction: {
    width: '100%',
    height: 54,
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  startBtn: {
    backgroundColor: '#3B82F6',
  },
  completeBtn: {
    backgroundColor: '#10B981',
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  modalOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  modalSub: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 16,
  },
  otpInput: {
    borderBottomWidth: 2,
    borderBottomColor: '#4F46E5',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4F46E5',
    textAlign: 'center',
    width: '50%',
    marginVertical: 20,
    letterSpacing: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#64748B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: '#64748B',
    fontWeight: 'bold',
  },
  submitBtn: {
    flex: 1,
    backgroundColor: '#4F46E5',
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
