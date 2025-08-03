import { AIResponse } from "@shared/schema";

// Mock AI model for brain tumor detection
export function mockTumorDetection(): AIResponse {
  const tumorDetected = Math.random() > 0.6; // 40% chance of tumor detection
  
  if (!tumorDetected) {
    return {
      tumorDetected: false,
      tumorType: null,
      location: null,
      summary: "No tumor detected. The MRI scan appears normal with no signs of abnormal growth or masses.",
    };
  }

  const tumorTypes = ["Glioma", "Meningioma", "Pituitary"] as const;
  const locations = ["Frontal Lobe", "Temporal Lobe", "Cerebellum", "Parietal Lobe", "Occipital Lobe"] as const;
  
  const tumorType = tumorTypes[Math.floor(Math.random() * tumorTypes.length)];
  const location = locations[Math.floor(Math.random() * locations.length)];
  
  const summaries = {
    Glioma: `${tumorType} detected in the ${location}. This type of tumor originates from glial cells and requires immediate medical attention for proper staging and treatment planning.`,
    Meningioma: `${tumorType} identified in the ${location} region. This tumor arises from the meninges and is typically slow-growing. Further evaluation recommended.`,
    Pituitary: `${tumorType} tumor detected near the pituitary gland region. This type affects hormone production and requires endocrinological evaluation alongside neurosurgical consultation.`,
  };

  return {
    tumorDetected: true,
    tumorType,
    location,
    summary: summaries[tumorType],
  };
}
