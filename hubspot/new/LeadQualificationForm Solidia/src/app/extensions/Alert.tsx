import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Flex, Icon } from "@hubspot/ui-extensions";

interface TimedAlertProps {
  type: "warning" | "success" | "danger" | "info";
  title?: string;
  message: string;
  duration?: number; // ms (0 = no auto close)
  onClose: () => void;
}

const ANIMATION_DURATION = 300; // ms

const TimedAlert: React.FC<TimedAlertProps> = ({
  type,
  title = "",
  message,
  duration = 8000,
  onClose,
}) => {
  const [visible, setVisible] = useState(true);

  // Auto close
  useEffect(() => {
    if (!duration || duration <= 0) return;

    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  const handleClose = () => {
    setVisible(false);

    // Espera a que termine la animación
    setTimeout(() => {
      onClose();
    }, ANIMATION_DURATION);
  };

  return (
    <Box>
      <Alert variant={type} title={title}>
        <Flex justify="between" align="start" gap="small">
          <Box>
            {message}
          </Box>

          {/* X arriba a la derecha */}
          <Button
            variant="secondary"
            size="xs"
            onClick={handleClose}
            aria-label="Close alert"
          >
            <Icon name="remove" />
          </Button>
        </Flex>
      </Alert>
    </Box>
  );
};

export default TimedAlert;