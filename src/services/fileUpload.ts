import { Platform } from 'react-native';
import { launchImageLibrary, launchCamera, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import DocumentPicker from 'react-native-document-picker';

export interface FileUploadResult {
  success: boolean;
  file?: {
    uri: string;
    type: string;
    name: string;
    size: number;
  };
  error?: string;
}

export class FileUploadService {
  /**
   * Pick an image from camera or gallery
   */
  static async pickImage(source: 'camera' | 'gallery' = 'gallery'): Promise<FileUploadResult> {
    try {
      const options = {
        mediaType: 'photo' as MediaType,
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
      };

      return new Promise((resolve) => {
        const callback = (response: ImagePickerResponse) => {
          if (response.didCancel) {
            resolve({ success: false, error: 'User cancelled' });
            return;
          }

          if (response.errorMessage) {
            resolve({ success: false, error: response.errorMessage });
            return;
          }

          const asset = response.assets?.[0];
          if (!asset) {
            resolve({ success: false, error: 'No image selected' });
            return;
          }

          resolve({
            success: true,
            file: {
              uri: asset.uri || '',
              type: asset.type || 'image/jpeg',
              name: asset.fileName || `image_${Date.now()}.jpg`,
              size: asset.fileSize || 0,
            },
          });
        };

        if (source === 'camera') {
          launchCamera(options, callback);
        } else {
          launchImageLibrary(options, callback);
        }
      });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Pick a document file
   */
  static async pickDocument(types?: string[]): Promise<FileUploadResult> {
    try {
      const allowedTypes = types || [
        DocumentPicker.types.pdf,
        DocumentPicker.types.images,
        DocumentPicker.types.doc,
        DocumentPicker.types.docx,
      ];

      const result = await DocumentPicker.pick({
        type: allowedTypes,
        allowMultiSelection: false,
      });

      const file = result[0];
      if (!file) {
        return { success: false, error: 'No file selected' };
      }

      return {
        success: true,
        file: {
          uri: file.uri,
          type: file.type || 'application/octet-stream',
          name: file.name || `document_${Date.now()}`,
          size: file.size || 0,
        },
      };
    } catch (error) {
      if (DocumentPicker.isCancel(error)) {
        return { success: false, error: 'User cancelled' };
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Upload file to server
   */
  static async uploadFile(
    file: { uri: string; type: string; name: string },
    endpoint: string,
    additionalData?: Record<string, any>
  ): Promise<{ success: boolean; url?: string; error?: string }> {
    try {
      const formData = new FormData();
      
      // Add the file
      formData.append('file', {
        uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
        type: file.type,
        name: file.name,
      } as any);

      // Add additional data
      if (additionalData) {
        Object.keys(additionalData).forEach(key => {
          formData.append(key, additionalData[key]);
        });
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const result = await response.json();

      if (response.ok && result.success) {
        return {
          success: true,
          url: result.url || result.data?.url,
        };
      } else {
        return {
          success: false,
          error: result.message || 'Upload failed',
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed',
      };
    }
  }

  /**
   * Show file picker options
   */
  static showPickerOptions(
    onCamera: () => void,
    onGallery: () => void,
    onDocument?: () => void,
    onCancel?: () => void
  ) {
    // This would typically use a native alert or modal
    // For now, we'll just call the gallery option as default
    onGallery();
  }

  /**
   * Validate file size
   */
  static validateFileSize(size: number, maxSizeMB: number = 5): boolean {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return size <= maxSizeBytes;
  }

  /**
   * Validate file type
   */
  static validateFileType(type: string, allowedTypes: string[]): boolean {
    return allowedTypes.some(allowedType => 
      type.toLowerCase().includes(allowedType.toLowerCase())
    );
  }

  /**
   * Get file extension from name
   */
  static getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() || '';
  }

  /**
   * Format file size for display
   */
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

// Export utility functions
export const {
  pickImage,
  pickDocument,
  uploadFile,
  showPickerOptions,
  validateFileSize,
  validateFileType,
  getFileExtension,
  formatFileSize,
} = FileUploadService;
