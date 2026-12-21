import { Request, Response } from 'express';
import db from '../config/db';
import { sendSuccess, sendError } from '../utils/response.util';

// Static emergency contacts for Nepal
const EMERGENCY_CONTACTS = [
  { name: 'Nepal Police', phone: '+977100', service: 'POLICE' },
  { name: 'Traffic Police', phone: '+977103', service: 'TRAFFIC' },
  { name: 'National Ambulance', phone: '+977102', service: 'AMBULANCE' },
  { name: 'PlugPoint Support', phone: '+9779800000099', service: 'PLUGPOINT' },
];

export const triggerSos = async (req: Request, res: Response) => {
  try {
    const { lat, lng, type = 'TOWING' } = req.body;

    // Find nearest stations (potential help points)
    const stations = db.prepare('SELECT id, name, contact_phone, latitude, longitude FROM stations').all() as any[];

    const nearestStations = stations
      .filter((s) => s.contact_phone)
      .map((s) => ({
        id: s.id,
        name: s.name,
        phone: s.contact_phone,
        distanceKm:
          lat && lng
            ? Math.sqrt((s.latitude - lat) ** 2 + (s.longitude - lng) ** 2) * 111
            : null,
      }))
      .sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999))
      .slice(0, 3);

    return sendSuccess(res, {
      type,
      location: { lat, lng },
      emergencyContacts: EMERGENCY_CONTACTS,
      nearbyStations: nearestStations,
      message: 'SOS received. Call any contact below for immediate help.',
    });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};