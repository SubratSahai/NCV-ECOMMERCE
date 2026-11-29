import { Request, Response, NextFunction } from 'express';
import * as enquiryRepo from '../repositories/enquiry.repository';
import { successResponse } from '../utils/helpers';
import { parsePagination } from '../utils/pagination';

export function createEnquiry(req: Request, res: Response, next: NextFunction): void {
  try {
    const enquiry = enquiryRepo.createEnquiry(req.body);
    res.status(201).json(successResponse(enquiry, 'Enquiry submitted'));
  } catch (err) { next(err); }
}

export function createDealerApplication(req: Request, res: Response, next: NextFunction): void {
  try {
    const app = enquiryRepo.createDealerApplication(req.body);
    res.status(201).json(successResponse(app, 'Application submitted'));
  } catch (err) { next(err); }
}

export function listEnquiries(req: Request, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    const type = req.query.type as string | undefined;
    res.json(successResponse(enquiryRepo.findAllEnquiries(page, limit, type)));
  } catch (err) { next(err); }
}

export function updateEnquiryStatus(req: Request, res: Response, next: NextFunction): void {
  try {
    enquiryRepo.updateEnquiryStatus(req.params.id, req.body.status);
    res.json(successResponse(null, 'Status updated'));
  } catch (err) { next(err); }
}
