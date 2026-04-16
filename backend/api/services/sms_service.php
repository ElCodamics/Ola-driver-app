<?php
/**
 * SMS Service for Driver App
 */
class SMSService {
    public function sendOTP($phone, $otp) {
        $message = "Your Ola Driver login OTP is: $otp. Valid for 5 minutes.";
        
        // Mocking for now: Log to file
        $logDir = __DIR__ . '/../../logs';
        if (!is_dir($logDir)) {
            mkdir($logDir, 0777, true);
        }
        $logFile = $logDir . '/sms_logs.txt';
        $entry = date('Y-m-d H:i:s') . " | To: $phone | OTP: $otp\n";
        file_put_contents($logFile, $entry, FILE_APPEND);
        
        return true;
    }
}
?>
