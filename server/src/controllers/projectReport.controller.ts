import { getProjectReport } from "../services/projectReport.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getReportForProject = asyncHandler(async (req, res) => {
  const report = await getProjectReport(String(req.params.projectId), req.user!.id);

  sendSuccess(res, {
    data: {
      report
    }
  });
});
