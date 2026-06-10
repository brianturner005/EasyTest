import { StepType } from "./types";

export interface StepFieldDefinition {
  key: string;
  label: string;
  placeholder?: string;
  required?: boolean;
}

export interface StepDefinition {
  type: StepType;
  label: string;
  description: string;
  fields: StepFieldDefinition[];
}

export const STEP_DEFINITIONS: Record<StepType, StepDefinition> = {
  navigate: {
    type: "navigate",
    label: "Navigate",
    description: "Go to a URL",
    fields: [{ key: "url", label: "URL", placeholder: "https://example.com", required: true }],
  },
  click: {
    type: "click",
    label: "Click",
    description: "Click an element",
    fields: [{ key: "selector", label: "Selector", placeholder: "#submit-button", required: true }],
  },
  fill: {
    type: "fill",
    label: "Fill",
    description: "Type text into a field",
    fields: [
      { key: "selector", label: "Selector", placeholder: "#email", required: true },
      { key: "value", label: "Value", placeholder: "user@example.com", required: true },
    ],
  },
  selectOption: {
    type: "selectOption",
    label: "Select Option",
    description: "Choose an option in a <select>",
    fields: [
      { key: "selector", label: "Selector", placeholder: "#country", required: true },
      { key: "value", label: "Value", placeholder: "US", required: true },
    ],
  },
  hover: {
    type: "hover",
    label: "Hover",
    description: "Hover over an element",
    fields: [{ key: "selector", label: "Selector", placeholder: "#menu", required: true }],
  },
  waitForSelector: {
    type: "waitForSelector",
    label: "Wait For Selector",
    description: "Wait until an element appears",
    fields: [
      { key: "selector", label: "Selector", placeholder: "#results", required: true },
      { key: "timeout", label: "Timeout (ms)", placeholder: "5000" },
    ],
  },
  assertText: {
    type: "assertText",
    label: "Assert Text",
    description: "Check that an element has the expected text",
    fields: [
      { key: "selector", label: "Selector", placeholder: "#message", required: true },
      { key: "value", label: "Expected text", placeholder: "Success", required: true },
    ],
  },
  assertVisible: {
    type: "assertVisible",
    label: "Assert Visible",
    description: "Check that an element is visible",
    fields: [{ key: "selector", label: "Selector", placeholder: "#welcome-banner", required: true }],
  },
  assertUrl: {
    type: "assertUrl",
    label: "Assert URL",
    description: "Check the current page URL",
    fields: [{ key: "value", label: "Expected URL", placeholder: "https://example.com/dashboard", required: true }],
  },
  screenshot: {
    type: "screenshot",
    label: "Screenshot",
    description: "Capture a screenshot of the page",
    fields: [],
  },
};

export const STEP_TYPES: StepType[] = Object.keys(STEP_DEFINITIONS) as StepType[];
