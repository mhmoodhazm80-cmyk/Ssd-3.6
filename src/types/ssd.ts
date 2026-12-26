export type DriveInterface = 'SATA' | 'NVMe' | 'USB';

export type FaultCategory =
  | 'partition'
  | 'firmware'
  | 'io'
  | 'security'
  | 'hardware'
  | 'qc';

export type FaultSeverity = 'recoverable' | 'advanced' | 'critical';

export type RepairEnvironment =
  | 'Windows Admin'
  | 'Windows C / IOCTL'
  | 'Linux LiveUSB'
  | 'Hardware / MPTool'
  | 'BIOS';

export type AggressivenessLevel = 'standard' | 'strong' | 'nuclear' | 'firmware';

export interface RepairMethod {
  tier: number;
  title: string;
  environment: RepairEnvironment;
  aggressiveness: AggressivenessLevel;
  duration: string;
  whyItWorks: string;
  commands: string;
  commandLang: 'powershell' | 'bash' | 'cmd' | 'c' | 'text';
  expectedOutcome: string;
  ifFails: string;
  notes?: string;
}

export interface FaultSignatureRule {
  pattern: string;
  isRegex?: boolean;
  label: string;
  weight: number;
}

export interface FaultProfile {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  category: FaultCategory;
  interfaces: DriveInterface[];
  severity: FaultSeverity;
  summary: string;
  symptoms: string[];
  symptomIds: string[];
  rootCause: string;
  verdict: string;
  estimatedTime: string;
  wipeNotice: string;
  recommendedEngine: EngineTarget;
  signatureRules: FaultSignatureRule[];
  methods: RepairMethod[];
}

export interface ControllerProfile {
  id: string;
  family: string;
  vendor: string;
  commonBrands: string;
  interfaces: DriveInterface[];
  flashIdTool: string;
  romSignature: string;
  mpToolName: string;
  romModeMethod: string;
  usbBridgeWarning: string;
  repairTip: string;
  relatedFaultId: string;
}

export interface SymptomOption {
  id: string;
  label: string;
  hint: string;
  group: 'windows' | 'linux' | 'firmware' | 'hardware';
}

export interface SampleLogPreset {
  id: string;
  label: string;
  description: string;
  logText: string;
  symptomIds: string[];
}

export interface ExtractedMetadata {
  devicePaths: string[];
  reportedModels: string[];
  reportedSizes: string[];
  detectedControllers: string[];
  smartFlags: string[];
  errorCodes: string[];
  isZeroOrRomSize: boolean;
  hasUsbBridge: boolean;
}

export interface DiagnosisMatch {
  fault: FaultProfile;
  score: number;
  matchedEvidence: string[];
  matchedSymptoms: string[];
}

export interface AnalysisResult {
  metadata: ExtractedMetadata;
  matches: DiagnosisMatch[];
  rawInputLength: number;
  recommendedNextStep: string;
}

export type EngineTarget = 'win_c' | 'win_ps' | 'linux_sh' | 'win_bat';

export interface EngineConfig {
  target: EngineTarget;
  windowsDriveIndex: number;
  linuxDevicePath: string;
  partitionStyle: 'GPT' | 'MBR' | 'RAW';
  wipeMode: 'standard' | 'strong' | 'nuclear';
  wipeMb: number;
  fileSystem: 'NTFS' | 'exFAT' | 'NONE';
  volumeLabel: string;
  includeSmartDump: boolean;
  includeTrimOrDiscard: boolean;
  includeSecurityErase: boolean;
  includeNvmeSanitize: boolean;
  includeSurfaceVerify: boolean;
}

export type DriveStatus =
  | 'pending'
  | 'in_progress'
  | 'needs_firmware'
  | 'ready_for_sale'
  | 'scrap';

export interface InventoryDrive {
  id: string;
  tag: string;
  brand: string;
  model: string;
  serial: string;
  capacityGb: string;
  iface: DriveInterface;
  controller: string;
  symptom: string;
  matchedFaultId?: string;
  status: DriveStatus;
  lastMethod: string;
  notes: string;
  updatedAt: string;
}

export type WorkspaceView =
  | 'auto_repair'
  | 'usb_eio'
  | 'part_slow'
  | 'safe_rom'
  | 'github'
  | 'analyzer'
  | 'recovery'
  | 'firmware'
  | 'branding'
  | 'battery'
  | 'shop_gift'
  | 'kb'
  | 'engine'
  | 'controllers'
  | 'inventory'
  | 'usb_flash'
  | 'learn';
