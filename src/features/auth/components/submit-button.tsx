import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface SubmitButtonProps {
  children: ReactNode;
  isLoading?: boolean;
  disabled?: boolean;
}

/** Full-width primary button of the auth cards. */
export const SubmitButton = ({ children, isLoading, disabled }: SubmitButtonProps) => (
  <Button
    type="submit"
    variant="primary"
    alignment="center"
    textSize="base"
    isLoading={isLoading}
    disabled={disabled}
    className="h-12.5 w-full rounded-sm font-semibold text-white hover:bg-primary-300"
  >
    {children}
  </Button>
);
