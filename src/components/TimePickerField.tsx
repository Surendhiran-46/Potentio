import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type TimePickerFieldProps = {
  label: string;
  value: string;
  onChange: (time: string) => void;
};

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = ['00', '15', '30', '45'];

export function TimePickerField({ label, value, onChange }: TimePickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempHour, setTempHour] = useState(value ? value.split(':')[0] : '09');
  const [tempMinute, setTempMinute] = useState(value ? value.split(':')[1] : '00');

  function handleOpen() {
    const [h = '09', m = '00'] = value.split(':');
    setTempHour(h);
    setTempMinute(m);
    setIsOpen(true);
  }

  function handleConfirm() {
    onChange(`${tempHour}:${tempMinute}`);
    setIsOpen(false);
  }

  return (
    <>
      <Pressable onPress={handleOpen} style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.timeText}>{value || 'Not set'}</Text>
      </Pressable>

      <Modal visible={isOpen} transparent animationType="fade" onRequestClose={() => setIsOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setIsOpen(false)}>
          <Pressable style={styles.pickerContainer} onPress={(e) => e.stopPropagation()}>
            <View style={styles.pickerHeader}>
              <Pressable onPress={() => setIsOpen(false)}>
                <Text style={styles.cancelButton}>Cancel</Text>
              </Pressable>
              <Text style={styles.pickerTitle}>{label}</Text>
              <Pressable onPress={handleConfirm}>
                <Text style={styles.confirmButton}>Done</Text>
              </Pressable>
            </View>

            <View style={styles.columns}>
              <View style={styles.column}>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContent}
                >
                  {HOURS.map((h) => (
                    <Pressable
                      key={h}
                      onPress={() => setTempHour(h)}
                      style={[styles.option, tempHour === h && styles.optionSelected]}
                    >
                      <Text style={[styles.optionText, tempHour === h && styles.optionTextSelected]}>
                        {h}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <Text style={styles.separator}>:</Text>

              <View style={styles.column}>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContent}
                >
                  {MINUTES.map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => setTempMinute(m)}
                      style={[styles.option, tempMinute === m && styles.optionSelected]}
                    >
                      <Text style={[styles.optionText, tempMinute === m && styles.optionTextSelected]}>
                        {m}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    backgroundColor: '#171514',
    borderColor: '#292522',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  label: {
    color: '#A8A09A',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  timeText: {
    color: '#F5EFE7',
    fontSize: 18,
    fontWeight: '700',
  },
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    flex: 1,
    justifyContent: 'center',
  },
  pickerContainer: {
    backgroundColor: '#1A1816',
    borderColor: '#2B2724',
    borderRadius: 22,
    borderWidth: 1,
    marginHorizontal: 30,
    overflow: 'hidden',
    width: 280,
  },
  pickerHeader: {
    alignItems: 'center',
    borderBottomColor: '#2B2724',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  pickerTitle: {
    color: '#F5EFE7',
    fontSize: 14,
    fontWeight: '800',
  },
  cancelButton: {
    color: '#A8917D',
    fontSize: 14,
    fontWeight: '700',
  },
  confirmButton: {
    color: '#A8917D',
    fontSize: 14,
    fontWeight: '800',
  },
  columns: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 20,
    paddingTop: 12,
  },
  column: {
    height: 180,
    width: 80,
  },
  scrollContent: {
    paddingVertical: 8,
  },
  option: {
    alignItems: 'center',
    borderRadius: 12,
    marginHorizontal: 8,
    marginVertical: 2,
    padding: 10,
  },
  optionSelected: {
    backgroundColor: '#2B2724',
  },
  optionText: {
    color: '#8E8680',
    fontSize: 18,
    fontWeight: '700',
  },
  optionTextSelected: {
    color: '#F5EFE7',
  },
  separator: {
    color: '#A8917D',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
});
