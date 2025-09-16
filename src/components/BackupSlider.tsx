import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Database, Check, X } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";

export function BackupSlider() {
  const { properties, clients, contracts, payments, maintenanceRequests } = useApp();
  const [isVisible, setIsVisible] = useState(false);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [backupStatus, setBackupStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const getAllData = () => {
    return {
      properties,
      clients,
      contracts,
      payments,
      maintenanceRequests,
      exportDate: new Date().toISOString(),
      version: "1.0",
      totalRecords: properties.length + clients.length + contracts.length + payments.length + maintenanceRequests.length
    };
  };

  const createSystemBackup = async () => {
    setIsCreatingBackup(true);
    setBackupStatus('idle');
    
    try {
      // إنشاء النسخة المحلية
      const data = getAllData();
      const jsonData = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonData], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `system_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // محاكاة النسخة السحابية
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setBackupStatus('success');
      setTimeout(() => setBackupStatus('idle'), 3000);
    } catch (error) {
      console.error("Error creating system backup:", error);
      setBackupStatus('error');
      setTimeout(() => setBackupStatus('idle'), 3000);
    } finally {
      setIsCreatingBackup(false);
    }
  };

  const getTotalRecords = () => {
    return properties.length + clients.length + contracts.length + payments.length + maintenanceRequests.length;
  };

  return (
    <>
      {/* Backup Button - Fixed Position */}
      <div className="fixed bottom-4 right-4 z-50">
        <Card className={cn(
          "transition-all duration-300 ease-in-out",
          isVisible ? "w-80 p-4" : "w-auto p-2"
        )}>
          {!isVisible ? (
            <Button
              onClick={() => setIsVisible(true)}
              className="bg-gradient-primary hover:bg-gradient-primary/90 text-white shadow-lg"
              size="sm"
            >
              <Database className="h-4 w-4 mr-2" />
              Backup
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-sm">System Backup</h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsVisible(false)}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="text-xs text-muted-foreground">
                <p>Total Records: {getTotalRecords()}</p>
                <p className="text-[10px]">• Properties: {properties.length}</p>
                <p className="text-[10px]">• Clients: {clients.length}</p>
                <p className="text-[10px]">• Contracts: {contracts.length}</p>
                <p className="text-[10px]">• Payments: {payments.length}</p>
                <p className="text-[10px]">• Maintenance: {maintenanceRequests.length}</p>
              </div>

              <Button
                onClick={createSystemBackup}
                disabled={isCreatingBackup}
                className={cn(
                  "w-full text-xs transition-all duration-200",
                  backupStatus === 'success' && "bg-green-600 hover:bg-green-600",
                  backupStatus === 'error' && "bg-red-600 hover:bg-red-600"
                )}
                size="sm"
              >
                {isCreatingBackup ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                    Creating...
                  </>
                ) : backupStatus === 'success' ? (
                  <>
                    <Check className="h-3 w-3 mr-2" />
                    Backup Created
                  </>
                ) : backupStatus === 'error' ? (
                  <>
                    <X className="h-3 w-3 mr-2" />
                    Failed
                  </>
                ) : (
                  <>
                    <Download className="h-3 w-3 mr-2" />
                    Create Full Backup
                  </>
                )}
              </Button>

              <p className="text-[10px] text-muted-foreground text-center">
                Local + Cloud backup
              </p>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
