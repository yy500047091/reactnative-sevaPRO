import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';

const serviceCategories = ['Plumbing', 'Electrical', 'Cleaning', 'AC Service', 'Salon'];

export default function RegistrationNavigator({ navigation }: any) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [experience, setExperience] = useState('3');
  const [selfieUrl, setSelfieUrl] = useState('');
  const [aadhaarUrl, setAadhaarUrl] = useState('');
  const [panUrl, setPanUrl] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');

  const toggleCategory = (cat: string) => {
    if (selectedServices.includes(cat)) {
      setSelectedServices(selectedServices.filter((s) => s !== cat));
    } else {
      setSelectedServices([...selectedServices, cat]);
    }
  };

  const handleSubmitRegistration = async () => {
    if (!name || !email || !phone || selectedServices.length === 0 || !accountNumber || !ifsc) {
      Alert.alert('Incomplete Form', 'Please complete all steps before submitting.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/workers/register', {
        name,
        email,
        phone,
        services: selectedServices.map((cat) => ({
          categoryId: cat.toLowerCase().replace(' ', '_'),
          experienceYears: Number(experience),
          subServices: [`${cat.toLowerCase().replace(' ', '_')}_standard`],
        })),
        coordinates: [77.2090, 28.6139], // Delhi Center defaults
        serviceRadius: 10,
        bankDetails: {
          accountNumber,
          ifsc,
          bankName: 'State Bank of India',
          accountHolderName: name,
        },
        documents: {
          selfie: selfieUrl || undefined,
          aadhaarFront: aadhaarUrl || undefined,
          pan: panUrl || undefined,
        },
      });

      setLoading(false);
      Alert.alert(
        'Success',
        'Your registration profile has been submitted for review! Approval takes 24-48 hours.',
        [{ text: 'Proceed', onPress: () => setStep(6) }]
      );
    } catch (err: any) {
      setLoading(false);
      const errMsg = err.response?.data?.error || 'Registration failed.';
      Alert.alert('Error', errMsg);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Professional Onboarding</Text>
        <Text style={styles.stepProgress}>{step <= 5 ? `Step ${step} of 5` : 'Reviewing'}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Step 1: Personal Info */}
        {step === 1 && (
          <View style={styles.stepBox}>
            <Text style={styles.stepTitle}>Step 1: Contact Details</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput style={styles.textInput} placeholder="John Doe" value={name} onChangeText={setName} />
            </View>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput style={styles.textInput} placeholder="john@example.com" value={email} onChangeText={setEmail} />
            </View>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput style={styles.textInput} placeholder="+91 99999 88888" value={phone} onChangeText={setPhone} />
            </View>
          </View>
        )}

        {/* Step 2: Service Category */}
        {step === 2 && (
          <View style={styles.stepBox}>
            <Text style={styles.stepTitle}>Step 2: Service Specialties</Text>
            <Text style={styles.sublabel}>Select categories you specialize in:</Text>
            <View style={styles.categoryGrid}>
              {serviceCategories.map((cat) => {
                const active = selectedServices.includes(cat);
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catCard, active && styles.catCardActive]}
                    onPress={() => toggleCategory(cat)}
                  >
                    <Text style={[styles.catCardText, active && styles.catCardTextActive]}>{cat}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={[styles.inputWrap, { marginTop: 24 }]}>
              <Text style={styles.label}>Years of Experience</Text>
              <TextInput style={styles.textInput} value={experience} onChangeText={setExperience} keyboardType="numeric" />
            </View>
          </View>
        )}

        {/* Step 3: Document Uploads */}
        {step === 3 && (
          <View style={styles.stepBox}>
            <Text style={styles.stepTitle}>Step 3: Document Uploads (Verification)</Text>
            <View style={styles.docItem}>
              <Text style={styles.docName}>1. Selfie Profile Photograph</Text>
              <TouchableOpacity style={styles.uploadBtn} onPress={() => setSelfieUrl('https://simulated_selfie_url.png')}>
                <Text style={styles.uploadBtnText}>{selfieUrl ? '✓ Selfie Captured' : '📸 Open Camera'}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.docItem}>
              <Text style={styles.docName}>2. Aadhaar Card (ID Proof)</Text>
              <TouchableOpacity style={styles.uploadBtn} onPress={() => setAadhaarUrl('https://simulated_aadhaar_url.png')}>
                <Text style={styles.uploadBtnText}>{aadhaarUrl ? '✓ Aadhaar Scanned' : '📂 Choose Document'}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.docItem}>
              <Text style={styles.docName}>3. PAN Card (Tax Proof)</Text>
              <TouchableOpacity style={styles.uploadBtn} onPress={() => setPanUrl('https://simulated_pan_url.png')}>
                <Text style={styles.uploadBtnText}>{panUrl ? '✓ PAN Card Scanned' : '📂 Choose Document'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Step 4: Bank Account */}
        {step === 4 && (
          <View style={styles.stepBox}>
            <Text style={styles.stepTitle}>Step 4: Bank Payout Account</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Account Number</Text>
              <TextInput style={styles.textInput} placeholder="0000 0000 0000" secureTextEntry value={accountNumber} onChangeText={setAccountNumber} />
            </View>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Bank IFSC Code</Text>
              <TextInput style={styles.textInput} placeholder="SBIN0001234" value={ifsc} onChangeText={setIfsc} autoCapitalize="characters" />
            </View>
          </View>
        )}

        {/* Step 5: Summary Review */}
        {step === 5 && (
          <View style={styles.stepBox}>
            <Text style={styles.stepTitle}>Step 5: Review Profile & Submit</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Professional</Text>
              <Text style={styles.summaryVal}>{name}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Phone</Text>
              <Text style={styles.summaryVal}>{phone}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Specialty</Text>
              <Text style={styles.summaryVal}>{selectedServices.join(', ')}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Bank IFSC</Text>
              <Text style={styles.summaryVal}>{ifsc}</Text>
            </View>
            <p style={styles.legalInfo}>By submitting, you agree to background checking audits.</p>
          </View>
        )}

        {/* Under Review Screen (Simulated approval wait) */}
        {step === 6 && (
          <View style={[styles.stepBox, { alignItems: 'center', py: 40 }]}>
            <Text style={styles.reviewIcon}>⏳</Text>
            <Text style={styles.reviewMainTitle}>Onboarding Under Review</Text>
            <p style={styles.reviewSub}>
              We are auditing your Aadhaar and PAN credentials. We will notify you via SMS when approved.
            </p>
            <TouchableOpacity style={styles.closeReviewBtn} onPress={() => setStep(1)}>
              <Text style={styles.closeReviewText}>Restart Simulation Onboarding</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Nav footer */}
      {step <= 5 && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.backBtn} onPress={() => (step > 1 ? setStep(step - 1) : null)}>
            <Text style={styles.backBtnText}>{step > 1 ? 'Back' : ''}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.nextBtn}
            onPress={() => (step === 5 ? handleSubmitRegistration() : setStep(step + 1))}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.nextBtnText}>{step === 5 ? 'Submit Application' : 'Next Step'}</Text>
            )}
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
    height: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  stepProgress: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: 'bold',
  },
  scrollContainer: {
    padding: 24,
  },
  stepBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 20,
  },
  inputWrap: {
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 48,
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '600',
    backgroundColor: '#F8FAFC',
  },
  sublabel: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 14,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  catCard: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
  },
  catCardActive: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  catCardText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  catCardTextActive: {
    color: '#4F46E5',
  },
  docItem: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 16,
  },
  docName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 10,
  },
  uploadBtn: {
    height: 44,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  uploadBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4F46E5',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  summaryVal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  legalInfo: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 20,
  },
  reviewIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  reviewMainTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  reviewSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  closeReviewBtn: {
    marginTop: 28,
    backgroundColor: '#0F172A',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  closeReviewText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  footer: {
    height: 80,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  backBtn: {
    padding: 12,
  },
  backBtnText: {
    color: '#64748B',
    fontSize: 15,
    fontWeight: 'bold',
  },
  nextBtn: {
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 10,
  },
  nextBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
