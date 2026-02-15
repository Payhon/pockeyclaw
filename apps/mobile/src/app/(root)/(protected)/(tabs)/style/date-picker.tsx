import React from 'react';
import { Alert } from 'react-native';

import {
  Button,
  DateTimePickerComponent as DatePicker,
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';

export default function DatePickerDemoScreen() {
  const [birthDate, setBirthDate] = React.useState<Date | undefined>();
  const [appointmentDate, setAppointmentDate] = React.useState<
    Date | undefined
  >();
  const [errors, setErrors] = React.useState<{
    birthDate?: string;
    appointmentDate?: string;
  }>({});

  const handleDateChange = (
    field: 'birthDate' | 'appointmentDate',
    date: Date,
  ) => {
    if (field === 'birthDate') {
      setBirthDate(date);
      let error: string | undefined;
      const birthDatePlus18 = new Date(date.getTime());
      birthDatePlus18.setFullYear(birthDatePlus18.getFullYear() + 18);
      if (birthDatePlus18 > new Date()) {
        error = 'Must be 18 years or older';
      }
      setErrors((prev) => ({ ...prev, birthDate: error }));
    }

    if (field === 'appointmentDate') {
      setAppointmentDate(date);
      let error: string | undefined;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) {
        error = 'Appointment must be in the future';
      }
      setErrors((prev) => ({ ...prev, appointmentDate: error }));
    }
  };

  const handleSubmit = () => {
    const newErrors: typeof errors = {};
    if (!birthDate) {
      newErrors.birthDate = 'Birth date is required';
    } else {
      const birthDatePlus18 = new Date(birthDate.getTime());
      birthDatePlus18.setFullYear(birthDatePlus18.getFullYear() + 18);
      if (birthDatePlus18 > new Date()) {
        newErrors.birthDate = 'Must be 18 years or older';
      }
    }

    if (!appointmentDate) {
      newErrors.appointmentDate = 'Appointment date is required';
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (appointmentDate < today)
        newErrors.appointmentDate = 'Appointment must be in the future';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      Alert.alert('Success', 'Form submitted successfully!');
    }
  };

  const maxBirthDate = new Date();
  maxBirthDate.setFullYear(maxBirthDate.getFullYear() - 18);
  const minAppointmentDate = new Date();
  minAppointmentDate.setDate(minAppointmentDate.getDate() + 1);

  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-6 py-6">
            <Text className="mb-1 text-xl font-semibold">
              Registration Form
            </Text>

            <DatePicker
              label="Date of Birth"
              value={birthDate}
              onChange={(d) => handleDateChange('birthDate', d)}
              placeholder="Select your birth date"
              maximumDate={maxBirthDate}
              error={errors.birthDate}
              mode="date"
            />

            <DatePicker
              label="Appointment"
              value={appointmentDate}
              onChange={(d) => handleDateChange('appointmentDate', d)}
              placeholder="Select appointment date and time"
              minimumDate={minAppointmentDate}
              error={errors.appointmentDate}
              mode="datetime"
              timeFormat="12"
            />

            <Button onPress={handleSubmit} label="Submit Registration" />
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
