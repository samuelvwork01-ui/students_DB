import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getDBConnection, getStudents } from '../../db/dbService';
import { theme } from '../../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen({ navigation }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch students whenever the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchStudentsData();
    }, []),
  );

  const fetchStudentsData = async () => {
    setLoading(true);
    try {
      const db = await getDBConnection();
      const data = await getStudents(db);
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  // The UI for a single student card in the list
  const renderStudentCard = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() =>
        navigation.navigate('StudentDetailScreen', { student: item })
      }
    >
      <View style={styles.cardContent}>
        {/* Profile Image */}
        {item.photoUri ? (
          <Image source={{ uri: item.photoUri }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.placeholderAvatar]}>
            <Text style={styles.placeholderText}>No Pic</Text>
          </View>
        )}

        {/* Text Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.studentName} numberOfLines={1}>
            {item.name}
          </Text>

          <Text style={styles.studentsDetails} numberOfLines={1}>
            {` ${item.class || 'null'} Std - ${item.section || 'null'} / ${
              item.school || 'null'
            } `}
          </Text>
        </View>

        {/* Arrow Icon */}
        <View style={styles.arrowIconContainer}>
          <Image
            source={require('../../assets/right_arrow.png')}
            style={styles.arrowIcon}
          />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Image
            source={require('../../assets/back_arrow.png')}
            style={styles.headerIcon}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>View Data</Text>
      </View>

      {/* List / Loading / Empty States */}
      <View style={styles.container}>
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : students.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={styles.emptyText}>No students found.</Text>
            <Text style={styles.emptySubText}>
              ADD data to register your first student.
            </Text>
          </View>
        ) : (
          <FlatList
            data={students}
            keyExtractor={item => item.id.toString()}
            renderItem={renderStudentCard}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.primary },
  backButton: { marginRight: 16 },
  headerIcon: { width: 26, height: 26, tintColor: theme.colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.primary,
  },
  headerTitle: { fontSize: 19, fontWeight: 'bold', color: theme.colors.white },

  container: { flex: 1, backgroundColor: '#F8F9FA' },
  listContent: { padding: 16, paddingBottom: 40 },

  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  emptySubText: { fontSize: 14, color: '#757575', textAlign: 'center' },

  // Card Styles
  card: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: 6,
    marginBottom: 14,
    padding: 16,
    elevation: 3, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: theme.colors.lightTeal,
  },
  placeholderAvatar: {
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#BDBDBD',
  },
  placeholderText: { fontSize: 10, color: '#757575', fontWeight: 'bold' },

  infoContainer: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'flex-end',
  },
  studentName: {
    fontSize: 16,
    fontWeight: 'semibold',
    color: theme.colors.textDark,
  },
  badgeRow: {},
  badge: {
    backgroundColor: '#E0F2F1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  badgeText: { fontSize: 12, color: theme.colors.primary, fontWeight: 'bold' },
  schoolText: { fontSize: 13, color: '#757575' },
  arrowIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
    height: 40,
    backgroundColor: theme.colors.primary,
    borderRadius: 50,
  },
  arrowIcon: {},
  studentsDetails: {
    fontSize: 12,
    color: theme.colors.lightTeal,
  },
});
