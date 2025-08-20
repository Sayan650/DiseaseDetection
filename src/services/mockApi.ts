/**
 * Mock API service for disease detection
 * Simulates real API behavior with delays and error scenarios
 */

export interface ImageData {
  uri: string;
  type: string;
  fileName: string;
  fileSize: number;
  width: number;
  height: number;
}

export interface DiagnosisResponse {
  disease: string;
  confidence: number;
  recommendations?: string[];
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: string;
}

// Sample disease data for mock responses
const MOCK_DISEASES = [
  {
    disease: "Bacterial Leaf Spot",
    confidence: 0.87,
    recommendations: [
      "Remove affected leaves immediately",
      "Apply copper-based fungicide",
      "Improve air circulation around plants",
      "Avoid overhead watering"
    ]
  },
  {
    disease: "Powdery Mildew",
    confidence: 0.92,
    recommendations: [
      "Increase air circulation",
      "Apply neem oil or sulfur-based treatment",
      "Remove infected plant parts",
      "Reduce humidity levels"
    ]
  },
  {
    disease: "Rust Disease",
    confidence: 0.78,
    recommendations: [
      "Remove infected leaves",
      "Apply appropriate fungicide",
      "Ensure proper plant spacing",
      "Water at soil level, not on leaves"
    ]
  },
  {
    disease: "Healthy Plant",
    confidence: 0.95,
    recommendations: [
      "Continue current care routine",
      "Monitor for any changes",
      "Maintain proper watering schedule",
      "Ensure adequate sunlight"
    ]
  }
];

// Error scenarios for testing
const ERROR_SCENARIOS = [
  {
    code: "NETWORK_ERROR",
    message: "Network connection failed",
    details: "Please check your internet connection and try again"
  },
  {
    code: "SERVER_ERROR",
    message: "Internal server error",
    details: "Our servers are experiencing issues. Please try again later"
  },
  {
    code: "INVALID_IMAGE",
    message: "Invalid image format",
    details: "Please upload a valid image file (JPG, PNG, or WEBP)"
  },
  {
    code: "IMAGE_TOO_LARGE",
    message: "Image file too large",
    details: "Please upload an image smaller than 10MB"
  },
  {
    code: "RATE_LIMIT",
    message: "Too many requests",
    details: "Please wait a moment before trying again"
  }
];

class MockApiService {
  private errorRate: number = 0.15; // 15% chance of error for testing
  private minDelay: number = 1500; // Minimum delay in ms
  private maxDelay: number = 3500; // Maximum delay in ms

  /**
   * Simulates disease detection API call
   * @param imageData - The image data to analyze
   * @returns Promise with diagnosis response or error
   */
  async detectDisease(imageData: ImageData): Promise<DiagnosisResponse> {
    // Simulate network delay
    const delay = this.getRandomDelay();
    await this.sleep(delay);

    // Simulate error scenarios for testing
    if (this.shouldSimulateError()) {
      const error = this.getRandomError();
      throw new Error(JSON.stringify(error));
    }

    // Validate image data
    this.validateImageData(imageData);

    // Generate mock response
    const mockResponse = this.generateMockResponse();
    
    return mockResponse;
  }

  /**
   * Simulates batch disease detection (for future use)
   * @param images - Array of image data
   * @returns Promise with array of diagnosis responses
   */
  async detectDiseases(images: ImageData[]): Promise<DiagnosisResponse[]> {
    const results: DiagnosisResponse[] = [];
    
    for (const image of images) {
      try {
        const result = await this.detectDisease(image);
        results.push(result);
      } catch (error) {
        // In batch processing, we might want to continue with other images
        console.warn('Failed to process image:', image.fileName, error);
      }
    }
    
    return results;
  }

  /**
   * Simulates checking API health/status
   * @returns Promise with service status
   */
  async getServiceStatus(): Promise<{ status: string; version: string; uptime: number }> {
    await this.sleep(500); // Quick response for health check
    
    return {
      status: 'healthy',
      version: '1.0.0',
      uptime: Math.floor(Math.random() * 86400) // Random uptime in seconds
    };
  }

  /**
   * Configure error simulation for testing
   * @param errorRate - Probability of error (0-1)
   */
  setErrorRate(errorRate: number): void {
    this.errorRate = Math.max(0, Math.min(1, errorRate));
  }

  /**
   * Configure delay range for testing
   * @param minDelay - Minimum delay in milliseconds
   * @param maxDelay - Maximum delay in milliseconds
   */
  setDelayRange(minDelay: number, maxDelay: number): void {
    this.minDelay = Math.max(0, minDelay);
    this.maxDelay = Math.max(this.minDelay, maxDelay);
  }

  // Private helper methods

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private getRandomDelay(): number {
    return Math.floor(Math.random() * (this.maxDelay - this.minDelay + 1)) + this.minDelay;
  }

  private shouldSimulateError(): boolean {
    return Math.random() < this.errorRate;
  }

  private getRandomError(): ApiError {
    const randomIndex = Math.floor(Math.random() * ERROR_SCENARIOS.length);
    return ERROR_SCENARIOS[randomIndex];
  }

  private validateImageData(imageData: ImageData): void {
    if (!imageData.uri) {
      throw new Error(JSON.stringify({
        code: "INVALID_IMAGE",
        message: "Missing image URI",
        details: "Image data must include a valid URI"
      }));
    }

    // Simulate file size validation
    if (imageData.fileSize > 10 * 1024 * 1024) { // 10MB limit
      throw new Error(JSON.stringify(ERROR_SCENARIOS.find(e => e.code === "IMAGE_TOO_LARGE")));
    }

    // Simulate file type validation
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(imageData.type.toLowerCase())) {
      throw new Error(JSON.stringify(ERROR_SCENARIOS.find(e => e.code === "INVALID_IMAGE")));
    }
  }

  private generateMockResponse(): DiagnosisResponse {
    const randomIndex = Math.floor(Math.random() * MOCK_DISEASES.length);
    const mockDisease = MOCK_DISEASES[randomIndex];
    
    // Add some randomness to confidence
    const confidenceVariation = (Math.random() - 0.5) * 0.1; // ±5% variation
    const adjustedConfidence = Math.max(0.1, Math.min(0.99, 
      mockDisease.confidence + confidenceVariation
    ));

    return {
      disease: mockDisease.disease,
      confidence: Math.round(adjustedConfidence * 100) / 100, // Round to 2 decimal places
      recommendations: mockDisease.recommendations,
      timestamp: new Date().toISOString()
    };
  }
}

// Export singleton instance
export const mockApiService = new MockApiService();

// Export class for testing purposes
export { MockApiService };