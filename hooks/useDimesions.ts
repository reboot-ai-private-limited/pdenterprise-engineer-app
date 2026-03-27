// src/utils/dimensions.js
import { Dimensions } from 'react-native'

// Get the device's screen dimensions
const { width, height } = Dimensions.get('window')

/**
 * Converts a percentage of the viewport width (vw) to a pixel value.
 * @param {number} percentage The percentage of the viewport width (e.g., 50 for 50vw).
 * @returns {number} The calculated pixel value.
 */
export const vw = (percentage: number) => {
  if (typeof percentage !== 'number' || percentage < 0) {
    console.warn('vw: Invalid percentage value. Please provide a positive number.')
    return 0 // Return 0 or throw an error for invalid input
  }
  return (width * percentage) / 100
}

/**
 * Converts a percentage of the viewport height (vh) to a pixel value.
 * @param {number} percentage The percentage of the viewport height (e.g., 50 for 50vh).
 * @returns {number} The calculated pixel value.
 */
export const vh = (percentage: number) => {
  if (typeof percentage !== 'number' || percentage < 0) {
    console.warn('vh: Invalid percentage value. Please provide a positive number.')
    return 0 // Return 0 or throw an error for invalid input
  }
  return (height * percentage) / 100
}

// Optional: You might also want a function for responsive font sizes
/**
 * Calculates a responsive font size based on screen width.
 * This is a common pattern to ensure text scales somewhat proportionally.
 * @param {number} size The base font size (e.g., 16).
 * @returns {number} The responsive font size.
 */
export const responsiveFontSize = (size: number) => {
  // You can adjust the scaling factor (e.g., 0.025) based on your design needs
  const scale = width / 400 // Using a base width of 400dp for scaling
  return Math.round(size * scale)
}
