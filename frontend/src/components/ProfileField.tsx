import React, { ReactNode } from 'react';
import { StyleProp, StyleSheet, Text, TextInput, TouchableOpacity, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useThemeStyles } from '../contexts/ThemeContext';

type SharedProps = {
  title?: string;
  titleIcon: keyof typeof Ionicons.glyphMap;
  fieldEditIcon?: keyof typeof Ionicons.glyphMap;
  trailingContent?: ReactNode;
  onPress: () => void;
  editing?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
};

type TextfieldProps = SharedProps & {
  fieldType: 'textfield';
  value: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  maxLines?: number;
};

type CustomProps = SharedProps & {
  fieldType: 'custom';
  children: ReactNode;
};

type ProfileFieldProps = TextfieldProps | CustomProps;

const ProfileField: React.FC<ProfileFieldProps> = (props) => {
  const { colors, styles } = useThemeStyles(createStyles);
  const fieldContent = props.fieldType === 'textfield'
    ? props.editing && props.onChangeText
      ? (
        <TextInput
          style={[styles.value, styles.input,
            props.maxLines ? styles.multilineInput : null,
            props.maxLines ? { maxHeight: props.maxLines * 18 } : null,
          ]}
          value={props.value}
          autoFocus
          onChangeText={props.onChangeText}
          placeholder={props.placeholder}
          placeholderTextColor={colors.greyMuted}
          multiline={Boolean(props.maxLines && props.maxLines > 1)}
          numberOfLines={props.maxLines}
          textAlignVertical={props.maxLines && props.maxLines > 1 ? 'top' : 'center'}
        />
      )
      : (<Text style={styles.value} numberOfLines={props.maxLines || 2}>{props.value || props.placeholder || ''}</Text>
      )
    : props.children;

  const trailingIcon = props.fieldEditIcon === 'pencil'
    ? 'chevron-forward'
    : props.fieldEditIcon;

  return (
    <TouchableOpacity
      onPress={props.onPress}
      style={[styles.row, props.containerStyle]}
      activeOpacity={0.7}>
      <View style={styles.iconTile}>
        <Ionicons name={props.titleIcon} size={20} color={colors.secondary} />
      </View>

      <View style={styles.content}>
        {props.title ? <Text style={styles.title} numberOfLines={1}>{props.title}</Text> : null}
        {fieldContent}
      </View>

      {props.trailingContent}
      {trailingIcon && !props.editing && (
        <Ionicons
          name={trailingIcon}
          size={trailingIcon === 'lock-closed' ? 16 : 18}
          color={trailingIcon === 'lock-closed' ? colors.greyMuted : colors.grey}
        />
      )}
    </TouchableOpacity>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontFamily: 'Google Sans Flex-SemiBold',
    color: colors.dark,
  },
  value: {
    color: colors.grey,
    fontSize: 13,
    fontFamily: 'Inter',
    marginTop: 2,
  },
  input: {
    paddingVertical: 0,
    minHeight: 18,
  },
  multilineInput: {
    minHeight: 54,
  },
});

export default ProfileField;