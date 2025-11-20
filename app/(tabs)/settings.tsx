import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, ActionSheetIOS, Platform, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Link } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeStore } from '@/store/themeStore';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const { theme: currentThemePreference, setTheme } = useThemeStore();
  const theme = Colors[colorScheme ?? 'light'];

  const toggleLanguage = () => {
    const newLang = i18n.language === 'it' ? 'en' : 'it';
    i18n.changeLanguage(newLang);
  };

  const handleThemeChange = () => {
      const options = ['Light', 'Dark', 'System', 'Annulla'];
      const cancelButtonIndex = 3;

      if (Platform.OS === 'ios') {
          ActionSheetIOS.showActionSheetWithOptions(
              {
                  options,
                  cancelButtonIndex,
              },
              (buttonIndex) => {
                  if (buttonIndex === 0) setTheme('light');
                  else if (buttonIndex === 1) setTheme('dark');
                  else if (buttonIndex === 2) setTheme('system');
              }
          );
      } else {
          Alert.alert(
              'Scegli Tema',
              undefined,
              [
                  { text: 'Light', onPress: () => setTheme('light') },
                  { text: 'Dark', onPress: () => setTheme('dark') },
                  { text: 'System', onPress: () => setTheme('system') },
                  { text: 'Annulla', style: 'cancel' },
              ]
          );
      }
  };

  const SettingItem = ({ label, value, onPress, href, icon }: { label: string; value?: string; onPress?: () => void; href?: string; icon?: string }) => {
      const content = (
        <View style={[styles.row, { backgroundColor: theme.cardBackground }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {icon && <IconSymbol name={icon as any} size={22} color={theme.tint} />}
              <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {value && <Text style={[styles.value, { color: theme.icon }]}>{value}</Text>}
              <IconSymbol name="chevron.right" size={20} color={theme.icon} />
          </View>
        </View>
      );

      if (href) {
          return <Link href={href as any} asChild><TouchableOpacity>{content}</TouchableOpacity></Link>;
      }
      return <TouchableOpacity onPress={onPress}>{content}</TouchableOpacity>;
  };

  const getThemeLabel = () => {
      if (currentThemePreference === 'system') return 'System';
      return currentThemePreference === 'dark' ? 'Dark 🌙' : 'Light ☀️';
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>{t('settings.title')}</Text>

        <Text style={[styles.sectionTitle, { color: theme.icon }]}>Account</Text>
        <View style={styles.sectionContainer}>
            <SettingItem 
                label={t('settings.profile')} 
                href="/profile" 
                icon="person.crop.circle"
            />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.icon }]}>Generale</Text>
        <View style={styles.sectionContainer}>
            <SettingItem 
                label="Gestisci Orario Lezioni" 
                href="/timetable-modal" 
                icon="book.fill"
            />
             <SettingItem 
                label={t('settings.language')} 
                value={i18n.language === 'it' ? 'Italiano 🇮🇹' : 'English 🇬🇧'} 
                onPress={toggleLanguage}
                icon="gearshape.fill" 
            />
             <SettingItem 
                label={t('settings.theme')} 
                value={getThemeLabel()}
                onPress={handleThemeChange}
                icon="chart.bar.fill" 
            />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.icon }]}>Altro</Text>
        <View style={styles.sectionContainer}>
             <SettingItem 
                label="Info App" 
                value="v1.0.0" 
                icon="house.fill"
            />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
      padding: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  sectionTitle: {
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 8,
      textTransform: 'uppercase',
      marginLeft: 16,
  },
  sectionContainer: {
      borderRadius: 12,
      overflow: 'hidden',
      marginBottom: 32,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  label: {
    fontSize: 17,
  },
  value: {
    fontSize: 17,
  },
});
