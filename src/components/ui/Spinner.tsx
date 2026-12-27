import { LoaderCircle } from "lucide-react";

export const Spinner = ({ size = 16 }: { size?: number }) => <LoaderCircle size={size} aria-hidden="true" className="animate-spin" />;
