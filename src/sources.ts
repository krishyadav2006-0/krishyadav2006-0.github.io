// The Arduino sketches and wiring diagrams, shown on their project's page. They are read from projects/.
import attendance from '../projects/attendance/attendance/attendance.ino?raw';
import lifiReceiver from '../projects/lifi/lifi_receiver/lifi_receiver.ino?raw';
import lifiSender from '../projects/lifi/lifi_sender/lifi_sender.ino?raw';
import rainDetection from '../projects/rain-detection/rain_detection/rain_detection.ino?raw';
import smartDustbin from '../projects/smart-dustbin/smart_dustbin/smart_dustbin.ino?raw';
import attendanceWiring from '../projects/attendance/wiring.svg';
import lifiWiring from '../projects/lifi/wiring.svg';
import rainWiring from '../projects/rain-detection/wiring.svg';
import dustbinWiring from '../projects/smart-dustbin/wiring.svg';

export const wirings: Record<string, string> = { 'smart-dustbin': dustbinWiring, lifi: lifiWiring, 'rain-detection': rainWiring, attendance: attendanceWiring };
export const sources: Record<string, { file: string; code: string }[]> = {
  'smart-dustbin': [{ file: 'smart_dustbin.ino', code: smartDustbin }],
  lifi: [{ file: 'lifi_sender.ino', code: lifiSender }, { file: 'lifi_receiver.ino', code: lifiReceiver }],
  'rain-detection': [{ file: 'rain_detection.ino', code: rainDetection }],
  attendance: [{ file: 'attendance.ino', code: attendance }],
};
