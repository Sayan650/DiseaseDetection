import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Alert,
  Platform,
  Dimensions,
  TouchableOpacity,
  Modal,
  Vibration,
} from 'react-native';
import {
  launchImageLibrary,
  launchCamera,
  ImagePickerResponse,
  MediaType,
  ImageLibraryOptions,
  CameraOptions,
  ImagePickerOptions,
} from 'react-native-image-picker';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { theme } from '../constants/theme';
import { animations, springs } from '../constants/animations';
import { Button } from './common/Button';
import { Card } from './common/Card';

const { width: screenWidth } = Dimensions.get('window');
const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

export interface ImageData {
  uri: string;
  type: string;
  fileName: string;
  fileSize: number;
  width: number;
  height: number;
}

export interface ImageUploaderProps {
  onImageSelected: (image: ImageData | null) => void;
  selectedImage?: ImageData | null;
  maxFileSize?: number; // in bytes, default 5MB
  allowedTypes?: string[];
  compressionQuality?: number; // 0-1, default 0.8
  testID?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageSelected,
  selectedImage,
  maxFileSize = 5 * 1024 * 1024, // 5MB
  allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'],
  compressionQuality = 0.8,
  testID = 'image-uploader',
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const validateImage = useCallback((response: ImagePickerResponse): string | null => {
    if (!response.assets || response.assets.length === 0) {
      return 'No image selected';
    }

    const asset = response.assets[0];
    
    if (!asset.uri) {
      return 'Invalid image file';
    }

    if (asset.fileSize && asset.fileSize > maxFileSize) {
      const maxSizeMB = (maxFileSize / (1024 * 1024)).toFixed(1);
      return `Image size must be less than ${maxSizeMB}MB`;
    }

    if (asset.type && !allowedTypes.includes(asset.type)) {
      return `Only ${allowedTypes.join(', ')} files are supported`;
    }

    return null;
  }, [maxFileSize, allowedTypes]);

  const processImage = useCallback((response: ImagePickerResponse) => {
    setIsLoading(true);
    
    try {
      const validationError = validateImage(response);
      if (validationError) {
        Alert.alert('Invalid Image', validationError);
        setIsLoading(false);
        return;
      }

      const asset = response.assets![0];
      
      const imageData: ImageData = {
        uri: asset.uri!,
        type: asset.type || 'image/jpeg',
        fileName: asset.fileName || `image_${Date.now()}.jpg`,
        fileSize: asset.fileSize || 0,
        width: asset.width || 0,
        height: asset.height || 0,
      };

      onImageSelected(imageData);
    } catch (error) {
      console.error('Error processing image:', error);
      Alert.alert('Error', 'Failed to process the selected image');
    } finally {
      setIsLoading(false);
    }
  }, [validateImage, onImageSelected]);

  const handleCameraLaunch = useCallback(() => {
    const options: CameraOptions = {
      mediaType: 'photo' as MediaType,
      quality: compressionQuality,
      maxWidth: 1024,
      maxHeight: 1024,
      includeBase64: false,
    };

    launchCamera(options, (response) => {
      setIsModalVisible(false);
      
      if (response.didCancel) {
        return;
      }
      
      if (response.errorCode) {
        let errorMessage = 'Camera error occurred';
        switch (response.errorCode) {
          case 'camera_unavailable':
            errorMessage = 'Camera is not available on this device';
            break;
          case 'permission':
            errorMessage = 'Camera permission is required to take photos';
            break;
          default:
            errorMessage = response.errorMessage || errorMessage;
        }
        Alert.alert('Camera Error', errorMessage);
        return;
      }

      processImage(response);
    });
  }, [compressionQuality, processImage]);

  const handleGalleryLaunch = useCallback(() => {
    const options: ImageLibraryOptions = {
      mediaType: 'photo' as MediaType,
      quality: compressionQuality,
      maxWidth: 1024,
      maxHeight: 1024,
      includeBase64: false,
      selectionLimit: 1,
    };

    launchImageLibrary(options, (response) => {
      setIsModalVisible(false);
      
      if (response.didCancel) {
        return;
      }
      
      if (response.errorCode) {
        let errorMessage = 'Gallery error occurred';
        switch (response.errorCode) {
          case 'permission':
            errorMessage = 'Gallery permission is required to select photos';
            break;
          default:
            errorMessage = response.errorMessage || errorMessage;
        }
        Alert.alert('Gallery Error', errorMessage);
        return;
      }

      processImage(response);
    });
  }, [compressionQuality, processImage]);

  const handleRemoveImage = useCallback(() => {
    Alert.alert(
      'Remove Image',
      'Are you sure you want to remove the selected image?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => onImageSelected(null),
        },
      ]
    );
  }, [onImageSelected]);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(animations.buttonPress.scale.pressed, springs.snappy);
    runOnJS(Vibration.vibrate)(50);
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(animations.buttonPress.scale.released, springs.snappy);
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: withTiming(opacity.value, {
        duration: animations.fade.duration,
      }),
    };
  });

  const getImageAspectRatio = useCallback(() => {
    if (!selectedImage || !selectedImage.width || !selectedImage.height) {
      return 1;
    }
    return selectedImage.width / selectedImage.height;
  }, [selectedImage]);

  const getImageDimensions = useCallback(() => {
    const maxWidth = screenWidth - (theme.spacing.lg * 2);
    const maxHeight = 300;
    const aspectRatio = getImageAspectRatio();
    
    let width = maxWidth;
    let height = width / aspectRatio;
    
    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }
    
    return { width, height };
  }, [getImageAspectRatio]);

  return (
    <View style={styles.container} testID={testID}>
      {selectedImage ? (
        <Card style={styles.imageContainer}>
          <Image
            source={{ uri: selectedImage.uri }}
            style={[styles.selectedImage, getImageDimensions()]}
            resizeMode="cover"
            testID={`${testID}-preview`}
          />
          <View style={styles.imageInfo}>
            <Text style={styles.imageInfoText}>
              {selectedImage.fileName}
            </Text>
            <Text style={styles.imageInfoSubtext}>
              {(selectedImage.fileSize / 1024).toFixed(1)} KB
            </Text>
          </View>
          <View style={styles.imageActions}>
            <Button
              title="Change Image"
              onPress={() => setIsModalVisible(true)}
              variant="outline"
              size="sm"
              testID={`${testID}-change-button`}
            />
            <Button
              title="Remove"
              onPress={handleRemoveImage}
              variant="ghost"
              size="sm"
              testID={`${testID}-remove-button`}
            />
          </View>
        </Card>
      ) : (
        <AnimatedTouchableOpacity
          style={[animatedStyle, styles.uploadArea]}
          onPress={() => setIsModalVisible(true)}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={isLoading}
          testID={`${testID}-upload-area`}
        >
          <Text style={styles.uploadIcon}>📷</Text>
          <Text style={styles.uploadTitle}>
            {isLoading ? 'Processing...' : 'Upload Image'}
          </Text>
          <Text style={styles.uploadSubtitle}>
            Tap to select from camera or gallery
          </Text>
        </AnimatedTouchableOpacity>
      )}

      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
        testID={`${testID}-modal`}
      >
        <View style={styles.modalOverlay}>
          <Card style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Image</Text>
            <Text style={styles.modalSubtitle}>
              Choose how you'd like to add an image
            </Text>
            
            <View style={styles.modalActions}>
              <Button
                title="📷 Camera"
                onPress={handleCameraLaunch}
                variant="primary"
                fullWidth
                testID={`${testID}-camera-button`}
              />
              <Button
                title="🖼️ Gallery"
                onPress={handleGalleryLaunch}
                variant="secondary"
                fullWidth
                testID={`${testID}-gallery-button`}
              />
              <Button
                title="Cancel"
                onPress={() => setIsModalVisible(false)}
                variant="ghost"
                fullWidth
                testID={`${testID}-cancel-button`}
              />
            </View>
          </Card>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  uploadArea: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  uploadIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.md,
  },
  uploadTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  uploadSubtitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  imageContainer: {
    padding: theme.spacing.md,
  },
  selectedImage: {
    borderRadius: theme.borderRadius.md,
    alignSelf: 'center',
  },
  imageInfo: {
    marginTop: theme.spacing.md,
    alignItems: 'center',
  },
  imageInfoText: {
    fontSize: theme.fontSize.base,
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.text,
    textAlign: 'center',
  },
  imageInfoSubtext: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  imageActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    padding: theme.spacing.xl,
  },
  modalTitle: {
    fontSize: theme.fontSize['2xl'],
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  modalSubtitle: {
    fontSize: theme.fontSize.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  modalActions: {
    gap: theme.spacing.md,
  },
});