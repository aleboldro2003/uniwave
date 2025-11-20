import React, { useRef, useEffect, useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { format, addDays, isSameDay, subDays, startOfWeek } from 'date-fns';
import { it, enUS } from 'date-fns/locale';
import { useCalendarStore } from '@/store/calendarStore';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const ITEM_WIDTH = 60; // 50 width + 10 gap
const VISIBLE_RANGE = 90; // Days before and after

export const WeekCalendarStrip = () => {
  const { selectedDate, setSelectedDate } = useCalendarStore();
  const { i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const flatListRef = useRef<FlatList>(null);
  
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const today = useMemo(() => new Date(), []);
  const locale = i18n.language === 'it' ? it : enUS;

  // Generate dates range: -VISIBLE_RANGE to +VISIBLE_RANGE days from today
  const dates = useMemo(() => {
    const start = subDays(today, VISIBLE_RANGE);
    return Array.from({ length: VISIBLE_RANGE * 2 + 1 }, (_, i) => addDays(start, i));
  }, [today]);

  // Initial Scroll to Today
  useEffect(() => {
      // Calculate index of today (which is exactly in the middle at VISIBLE_RANGE index)
      // We wait a tick to ensure layout is ready, or use getItemLayout
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: VISIBLE_RANGE, animated: false, viewPosition: 0.5 });
      }, 100);
  }, []);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = event.nativeEvent.contentOffset.x;
      const index = Math.floor(x / ITEM_WIDTH);
      if (index >= 0 && index < dates.length) {
          const date = dates[index];
          // Update header month if different
          if (date.getMonth() !== currentMonth.getMonth() || date.getFullYear() !== currentMonth.getFullYear()) {
              setCurrentMonth(date);
          }
      }
  };

  const getItemLayout = (_: any, index: number) => ({
      length: ITEM_WIDTH,
      offset: ITEM_WIDTH * index,
      index,
  });

  const goToday = () => {
      const todayIndex = VISIBLE_RANGE;
      flatListRef.current?.scrollToIndex({ index: todayIndex, animated: true, viewPosition: 0.5 });
      setSelectedDate(today);
      setCurrentMonth(today);
  };

  const renderItem = ({ item }: { item: Date }) => {
      const isSelected = isSameDay(item, selectedDate);
      const isToday = isSameDay(item, today);

      return (
        <TouchableOpacity
          onPress={() => setSelectedDate(item)}
          style={[
            styles.dayCard,
            isSelected && { backgroundColor: theme.tint },
            !isSelected && isToday && { borderColor: theme.tint, borderWidth: 1 },
          ]}
        >
          <Text style={[
            styles.dayName, 
            { color: isSelected ? '#fff' : theme.text }
          ]}>
            {format(item, 'EEE', { locale })}
          </Text>
          <Text style={[
            styles.dayNumber,
            { color: isSelected ? '#fff' : theme.text }
          ]}>
            {format(item, 'd')}
          </Text>
        </TouchableOpacity>
      );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
          <Text style={[styles.monthTitle, { color: theme.text }]}>
              {format(currentMonth, 'MMMM yyyy', { locale }).toUpperCase()}
          </Text>
          <TouchableOpacity onPress={goToday}>
              <Text style={[styles.todayButton, { color: theme.tint }]}>{i18n.language === 'it' ? 'Oggi' : 'Today'}</Text>
          </TouchableOpacity>
      </View>
      
      <FlatList
        ref={flatListRef}
        data={dates}
        renderItem={renderItem}
        keyExtractor={(item) => item.toISOString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        getItemLayout={getItemLayout}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        initialNumToRender={15}
        maxToRenderPerBatch={15}
        windowSize={5}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      marginBottom: 12,
  },
  monthTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      textTransform: 'capitalize',
  },
  todayButton: {
      fontSize: 14,
      fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  dayCard: {
    width: 50,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: 'transparent', // Default
    marginRight: 10, // Gap handling manually since FlatList gap prop is newer/not always stable with getItemLayout
  },
  dayName: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
