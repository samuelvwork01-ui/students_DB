import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../constants/theme';

// --- Colors extracted from your design ---
const COLORS = {
  primary: '#0D5B63', // Dark Teal Background
  primaryLightText: '#6D999F', // "6 Standard..." text
  white: '#FFFFFF',
  pageBg: '#F0F3F4', // Very bottom background

  // Top Cards
  cardLabel: '#0D5B63',
  cardValue: '#7EA2A6',

  // Fieldset & Bottom Section
  fieldsetBorder: '#98C2C7',
  fieldsetLegend: '#719A9F',
  rowLabel: '#A5C9CC',
  rowValue: '#387A81',
};

// --- Custom Components ---

// 1. Top floating info cards (Gender, DOB, Blood)
const TopInfoCard = ({ label, value }) => (
  <View style={styles.topInfoCard}>
    <Text style={styles.topInfoLabel}>{label}</Text>
    <Text style={styles.topInfoValue}>{value || '-'}</Text>
  </View>
);

// 2. Custom Fieldset (Outlined box with intersecting title)
const Fieldset = ({ title, children, style }) => (
  <View style={[styles.fieldSetContainer, style]}>
    <Text style={styles.fieldSetLegend}>{title}</Text>
    {children}
  </View>
);

// 3. Row for inside the Fieldsets
const FieldsetRow = ({ label, value, isLast }) => (
  <View style={[styles.rowContainer, isLast && { marginBottom: 0 }]}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue} numberOfLines={1}>
      {value || '-'}
    </Text>
  </View>
);

export default function StudentDetailScreen({ route, navigation }) {
  // Extract student data or use fallback empty object to prevent crashes
  const student = route?.params?.student || {};

  const GOOGLE_API_KEY = 'AIzaSyAyrIcJd5dLuTmpqz9fYWG29EyXudkpLhg';

  const getStaticMapUrl = (lat, lng) => {
    return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=400x200&markers=color:blue%7C${lat},${lng}&key=${GOOGLE_API_KEY}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Image
            source={require('../../assets/back_arrow.png')}
            style={{ width: 24, height: 24, tintColor: COLORS.white }}
          />
        </TouchableOpacity>
      </View>

      {/* --- TOP PROFILE SECTION (FIXED) --- */}
      <View style={styles.profileSection}>
        <Image
          source={
            student.photoUri
              ? { uri: student.photoUri }
              : require('../../assets/image_placeholder.png') // Make sure this path is correct
          }
          style={styles.profileImage}
        />
        <Text style={styles.studentName}>{student.name || '-'}</Text>
        <Text style={styles.studentClass}>
          {student.class || 'null'} Standard "{student.section || 'null'}"
          Section
        </Text>
        <Text style={styles.schoolName}>{student.school || '-'}</Text>

        <View style={styles.topInfoRow}>
          <TopInfoCard label="Gender" value={student.gender || '-'} />
          <TopInfoCard label="DOB" value={student.dob || '-'} />
          <TopInfoCard label="Blood" value={student.bloodGroup || '-'} />
        </View>
      </View>

      {/* --- BOTTOM DETAILS SECTION (SCROLLABLE) --- */}
      <View style={styles.bottomSectionWrapper}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.bottomScrollContent}
        >
          <Fieldset title="Parents Details">
            <FieldsetRow
              label="Father's name"
              value={student.fatherName || '-'}
            />
            <FieldsetRow
              label="Mother's name"
              value={student.motherName || '-'}
            />
            <FieldsetRow
              label="Contact no."
              value={student.parentContact || '-'}
            />
            <FieldsetRow
              label="Emergency contact no."
              value={student.emergencyContact || '-'}
              isLast
            />
          </Fieldset>

          <Fieldset title="Residential Details" style={{ marginTop: 24 }}>
            <FieldsetRow label="Address 1" value={student.address1 || '-'} />
            <FieldsetRow label="Address 2" value={student.address2 || '-'} />
            <FieldsetRow label="City" value={student.city || '-'} />
            <FieldsetRow label="State" value={student.state || '-'} />
            <FieldsetRow label="Zip" value={student.zip || '-'} isLast />
          </Fieldset>

          <View style={styles.mapContainer}>
            <Image
              source={{
                uri: student.latitude
                  ? getStaticMapUrl(student.latitude, student.longitude)
                  : 'https://maps.googleapis.com/maps/api/staticmap?center=Chennai&zoom=13&size=400x200&key=' +
                    GOOGLE_API_KEY,
              }}
              style={styles.mapImage}
            />
            <TouchableOpacity style={styles.expandMapButton}>
              <Image
                source={require('../../assets/expand_icon.png')}
                style={styles.expandIcon}
              />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors?.primary || COLORS.primary, // Fallback to extracted color
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    // paddingTop: 10,
    paddingBottom: 10,
  },
  backButton: {
    padding: 8,
  },

  // --- Profile Section ---
  profileSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#CCC',
    marginBottom: 12,
  },
  studentName: {
    fontSize: 20,
    fontWeight: 'semibold',
    color: COLORS.white,
    marginBottom: 4,
  },
  studentClass: {
    fontSize: 12,
    color: COLORS.primaryLightText,
    marginBottom: 4,
  },
  schoolName: {
    fontSize: 12,
    color: COLORS.primaryLightText,
    marginBottom: 10,
  },
  topInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  topInfoCard: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingVertical: 12,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  topInfoLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.cardLabel,
    marginBottom: 4,
  },
  topInfoValue: {
    fontSize: 12,
    color: COLORS.cardValue,
    fontWeight: '500',
  },

  // --- Bottom Details Section ---
  bottomSectionWrapper: {
    flex: 1, // This makes the bottom section take up the remaining screen height
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30, // Smooth rounded corners at the top
    borderTopRightRadius: 30,
    marginTop: 10,
    overflow: 'hidden', // Ensures the ScrollView doesn't overlap the rounded corners
  },
  bottomScrollContent: {
    padding: 24,
    paddingBottom: 40, // Adds extra space at the very bottom so content doesn't get cut off
  },

  // --- Fieldset & Rows ---
  fieldSetContainer: {
    borderWidth: 1.5,
    borderColor: COLORS.fieldsetBorder,
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    position: 'relative',
  },
  fieldSetLegend: {
    position: 'absolute',
    top: -10,
    left: 12,
    backgroundColor: COLORS.white,
    paddingHorizontal: 6,
    color: COLORS.fieldsetLegend,
    fontSize: 13,
    fontWeight: '600',
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  rowLabel: {
    flex: 1,
    fontSize: 14,
    color: COLORS.rowLabel,
    fontWeight: '500',
  },
  rowValue: {
    flex: 1.2,
    fontSize: 14,
    color: COLORS.rowValue,
    fontWeight: '500',
  },

  // --- Map ---
  mapContainer: {
    height: 120,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    marginTop: 24,
    borderWidth: 1.5,
    borderColor: theme.colors.lightTeal,
  },
  mapImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  expandMapButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.white,

    borderRadius: 4,
  },
  expandIcon: {
    width: 24,
    height: 24,
  },
});
