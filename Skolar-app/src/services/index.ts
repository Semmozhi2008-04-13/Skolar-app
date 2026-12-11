export { authService } from "./authService";
export { conceptService } from "./conceptService";
export { apiClient, courseService, getApiErrorMessage } from "./courseService";
export {
  healthService,
  type ServerHealthResponse,
  type StorageHealthStatus,
  type WorkspaceStateResponse,
} from "./healthService";
export { progressService } from "./progressService";

import { authService } from "./authService";
import { conceptService } from "./conceptService";
import { courseService } from "./courseService";
import { healthService } from "./healthService";
import { progressService } from "./progressService";

export const skolarService = {
  ...healthService,
  ...authService,
  ...courseService,
  ...conceptService,
  ...progressService,
};
