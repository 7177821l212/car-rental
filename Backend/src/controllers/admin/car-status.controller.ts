import { Request, Response } from 'express';
import { CarStatusService } from '../../services/car-status.service';

export const updateAllCarStatuses = async (req: Request, res: Response) => {
  try {
    console.log('🔄 Manual car status update requested');
    
    await CarStatusService.updateCarStatuses();
    
    res.status(200).json({
      success: true,
      message: 'Car statuses updated successfully',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error in updateAllCarStatuses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update car statuses',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const updateCarStatus = async (req: Request, res: Response) => {
  try {
    const { carId } = req.params;
    
    if (!carId || isNaN(Number(carId))) {
      return res.status(400).json({
        success: false,
        message: 'Valid car ID is required'
      });
    }

    console.log(`🔄 Manual car status update requested for car ID: ${carId}`);
    
    await CarStatusService.updateCarStatus(Number(carId));
    
    res.status(200).json({
      success: true,
      message: `Car status updated successfully for car ID: ${carId}`,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error in updateCarStatus:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update car status',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getCarsNeedingUpdate = async (req: Request, res: Response) => {
  try {
    console.log('📋 Getting cars that need status updates');
    
    const cars = await CarStatusService.getCarsNeedingUpdate();
    
    res.status(200).json({
      success: true,
      data: cars,
      count: cars.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error in getCarsNeedingUpdate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get cars needing updates',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}; 