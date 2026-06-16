import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import axios from 'axios';
import { colors } from '../../theme';

export default function LoginScreen({ navigation }: any) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      // Direct call to Express API
      const formattedPhone = phone.startsWith('+91') ? phone : `+91${phone}`;
      const response = await axios.post('http://localhost:5000/api/auth/send-otp', {
        phone: formattedPhone,
        role: 'customer',
      });

      setLoading(false);
      Alert.alert('OTP Sent', 'SMS dispatch simulated. Check backend terminal console log for the 6 digit code.');
      navigation.navigate('OTP', { phone: formattedPhone });
    } catch (error: any) {
      setLoading(false);
      const errMsg = error.response?.data?.error || 'Failed to dispatch verification code.';
      Alert.alert('Error', errMsg);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Brand Header */}
        <View style={styles.brandContainer}>
          <Text style={styles.logo}>ServeEase</Text>
          <Text style={styles.subtitle}>On-Demand Verified Professionals at Your Doorstep</Text>
        </View>

        {/* Input Wrapper */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Mobile Number</Text>
          <View style={styles.phoneInputRow}>
            <Text style={styles.countryCode}>🇮🇳 +91</Text>
            <TextInput
              style={styles.textInput}
              keyboardType="phone-pad"
              maxLength={10}
              placeholder="99999 00000"
              placeholderTextColor="#94A3B8"
              value={phone}
              onChangeText={setPhone}
            />
          </View>
          <p style={styles.hint}>We will send a 6-digit verification code to this number.</p>
        </View>

        {/* Action Button */}
        <TouchableOpacity style={styles.button} onPress={handleSendOTP} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Get Verification Code</Text>
          )}
        </TouchableOpacity>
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
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingVertical: 40,
  },
  brandContainer: {
    marginTop: 60,
    alignItems: 'center',
  },
  logo: {
    fontSize: 34,
    fontWeight: 'bold',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  inputContainer: {
    marginVertical: 40,
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  countryCode: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#0F172A',
    fontWeight: '600',
  },
  hint: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 8,
  },
  button: {
    backgroundColor: colors.primary,
    height: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
