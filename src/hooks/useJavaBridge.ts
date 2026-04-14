import { Command } from '@tauri-apps/plugin-shell';
import { useState } from 'react';

export const useJavaBridge = () => {
  const [response, setResponse] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const callJava = async (command: string) => {
    setIsProcessing(true);
    try {
      // Appel du sidecar configuré dans tauri.conf.json
      const javaCommand = Command.sidecar('binaries/java-bridge', [command]);
      
      const output = await javaCommand.execute();
      
      if (output.code === 0) {
        // On parse la réponse JSON renvoyée par Java
        try {
          const jsonResponse = JSON.parse(output.stdout);
          setResponse(jsonResponse);
          return jsonResponse;
        } catch (e) {
          setResponse({ status: 'success', message: output.stdout });
          return output.stdout;
        }
      } else {
        setResponse({ status: 'error', message: output.stderr });
        console.error('Java Sidecar Error:', output.stderr);
      }
    } catch (err) {
      console.error('Failed to call Java sidecar:', err);
      setResponse({ status: 'error', message: 'Impossible de contacter le coeur Java.' });
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    callJava,
    response,
    isProcessing
  };
};
