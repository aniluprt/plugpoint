import { Request, Response } from 'express';
import db from '../config/db';
import { sendSuccess, sendError } from '../utils/response.util';

export const getNearbyStations = async (req: Request, res: Response) => {
  try {
    // For now, we just fetch all stations. Later we can filter by lat/lng radius.
    const stations = db.prepare('SELECT * FROM stations').all();
    
    // Parse the JSON amenities string back into an object for the frontend
    const formattedStations = stations.map((station: any) => ({
      ...station,
      amenities: station.amenities ? JSON.parse(station.amenities) : {},
      is_online: Boolean(station.is_online)
    }));

    return sendSuccess(res, formattedStations);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const getStationById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const station = db.prepare('SELECT * FROM stations WHERE id = ?').get(id) as any;
    
    if (!station) {
      return sendError(res, 'Station not found', 'NOT_FOUND', 404);
    }

    // Also fetch the connectors for this station
    const connectors = db.prepare('SELECT * FROM station_connectors WHERE station_id = ?').all(id);
    
    station.amenities = station.amenities ? JSON.parse(station.amenities) : {};
    station.is_online = Boolean(station.is_online);
    station.connectors = connectors;

    return sendSuccess(res, station);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};