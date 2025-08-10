import { Request, Response } from 'express';
import Content from '../../models/content.model';

// Get all content sections
export const getAllContent = async (req: Request, res: Response) => {
  try {
    const content = await Content.findAll();
    
    // Parse JSON fields for each content section
    const parsedContent = content.map(item => {
      const parsed = item.toJSON();
      if (parsed.images) parsed.images = JSON.parse(parsed.images);
      if (parsed.stats) parsed.stats = JSON.parse(parsed.stats);
      if (parsed.steps) parsed.steps = JSON.parse(parsed.steps);
      if (parsed.testimonials) parsed.testimonials = JSON.parse(parsed.testimonials);
      if (parsed.links) parsed.links = JSON.parse(parsed.links);
      return parsed;
    });

    res.json({
      success: true,
      data: parsedContent
    });
  } catch (error) {
    console.error('Error fetching content:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch content',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get content by section
export const getContentBySection = async (req: Request, res: Response) => {
  try {
    const { section } = req.params;
    const content = await Content.findOne({ where: { section } });

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content section not found'
      });
    }

    const parsed = content.toJSON();
    if (parsed.images) parsed.images = JSON.parse(parsed.images);
    if (parsed.stats) parsed.stats = JSON.parse(parsed.stats);
    if (parsed.steps) parsed.steps = JSON.parse(parsed.steps);
    if (parsed.testimonials) parsed.testimonials = JSON.parse(parsed.testimonials);
    if (parsed.links) parsed.links = JSON.parse(parsed.links);

    res.json({
      success: true,
      data: parsed
    });
  } catch (error) {
    console.error('Error fetching content by section:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch content',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Create or update content section
export const upsertContent = async (req: Request, res: Response) => {
  try {
    const { section, title, subtitle, description, extendedDescription, buttonText, images, stats, steps, testimonials, links, copyright } = req.body;

    // Validate required fields
    if (!section || !title || !subtitle || !description) {
      return res.status(400).json({
        success: false,
        message: 'Section, title, subtitle, and description are required'
      });
    }

    // Prepare data for database
    const contentData: any = {
      section,
      title,
      subtitle,
      description,
      extendedDescription,
      buttonText,
      copyright
    };

    // Convert objects to JSON strings for storage
    if (images) contentData.images = JSON.stringify(images);
    if (stats) contentData.stats = JSON.stringify(stats);
    if (steps) contentData.steps = JSON.stringify(steps);
    if (testimonials) contentData.testimonials = JSON.stringify(testimonials);
    if (links) contentData.links = JSON.stringify(links);

    // Try to find existing content for this section
    const existingContent = await Content.findOne({ where: { section } });

    let result;
    if (existingContent) {
      // Update existing content
      result = await existingContent.update(contentData);
    } else {
      // Create new content
      result = await Content.create(contentData);
    }

    // Parse JSON fields for response
    const parsed = result.toJSON();
    if (parsed.images) parsed.images = JSON.parse(parsed.images);
    if (parsed.stats) parsed.stats = JSON.parse(parsed.stats);
    if (parsed.steps) parsed.steps = JSON.parse(parsed.steps);
    if (parsed.testimonials) parsed.testimonials = JSON.parse(parsed.testimonials);
    if (parsed.links) parsed.links = JSON.parse(parsed.links);

    res.json({
      success: true,
      message: existingContent ? 'Content updated successfully' : 'Content created successfully',
      data: parsed
    });
  } catch (error) {
    console.error('Error upserting content:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save content',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Delete content section
export const deleteContent = async (req: Request, res: Response) => {
  try {
    const { section } = req.params;
    const content = await Content.findOne({ where: { section } });

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content section not found'
      });
    }

    await content.destroy();

    res.json({
      success: true,
      message: 'Content deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting content:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete content',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Initialize default content (for first-time setup)
export const initializeDefaultContent = async (req: Request, res: Response) => {
  try {
    const defaultContent = [
      {
        section: 'hero',
        title: 'Affordable Self-Drive Car Rentals',
        subtitle: 'Experience the freedom of the road with our well-maintained fleet',
        description: 'Affordable rates, flexible bookings, and exceptional service in Coimbatore.',
        buttonText: 'SEARCH CARS',
        images: JSON.stringify(['s1.jpg', 's2.jpg', 's-3.jpg'])
      },
      {
        section: 'about',
        title: 'About Us',
        subtitle: 'Trusted self-drive car rental service in Coimbatore since 2012',
        description: 'Car Rento started in 2020 with a vision to provide affordable and reliable self-drive car rental services in Coimbatore. Named after Gogularamanaa, a Web Developer, we\'ve grown to become one of the premier car rental companies in the region.',
        extendedDescription: 'We prioritize your safety and comfort, offering a diverse fleet of well-maintained vehicles to suit every need and budget. Whether you need a compact car for city driving or a spacious SUV for family trips, we\'ve got you covered.',
        stats: JSON.stringify([
          { value: '500+', label: 'Happy Customers' },
          { value: '50+', label: 'Vehicles' },
          { value: '10+', label: 'Years Experience' }
        ])
      },
      {
        section: 'how-it-works',
        title: 'How It Works',
        subtitle: 'Rent a car in just 4 simple steps',
        description: 'Simple and straightforward process to get you on the road quickly.',
        steps: JSON.stringify([
          { 
            title: '1. Choose Your Car', 
            description: 'Select from our wide range of vehicles',
            icon: 'fa-id-card'
          },
          { 
            title: '2. Get Verified', 
            description: 'Complete quick verification to rent a car',
            icon: 'fa-car'
          },
          { 
            title: '3. Pick Up & Drive', 
            description: 'Collect your car and enjoy the journey',
            icon: 'fa-map-marker-alt'
          },
          { 
            title: '4. Return', 
            description: 'Drop off the car when you\'re done',
            icon: 'fa-hand-holding-heart'
          }
        ])
      },
      {
        section: 'testimonials',
        title: 'Customer Testimonials',
        subtitle: 'What our customers say about their experience',
        description: 'Real feedback from our satisfied customers.',
        testimonials: JSON.stringify([
          {
            car: 'Maruti 800',
            author: 'Ramanaa',
            rating: 5,
            content: 'The car offers a smooth and reliable ride with good fuel efficiency. The interior is well-designed, and the controls are user-friendly. Performance is reliable, making it a great choice for daily use.',
            image: 'maruti.jpeg'
          },
          {
            car: 'Honda City',
            author: 'Gogul',
            rating: 4.5,
            content: 'Excellent comfort with outstanding performance. The spacious interior and smooth handling make every journey enjoyable. Highly recommended for both city driving and long trips.',
            image: 'honda.jpeg'
          }
        ])
      },
      {
        section: 'contact',
        title: 'Contact Us',
        subtitle: 'Have questions? Get in touch with our team',
        description: 'We\'re here to help with all your car rental needs.',
        images: JSON.stringify(['contactus.jpg'])
      },
      {
        section: 'footer',
        title: 'Footer',
        subtitle: '',
        description: '',
        copyright: '© 2024 Car Rento. All rights reserved.',
        links: JSON.stringify([
          { text: 'Home', url: '/' },
          { text: 'About', url: '/about' },
          { text: 'Cars', url: '/cars' },
          { text: 'Contact', url: '/contact' }
        ])
      }
    ];

    // Check if content already exists
    const existingContent = await Content.findAll();
    if (existingContent.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Content already exists. Use update endpoints instead.'
      });
    }

    // Create default content
    const createdContent = await Content.bulkCreate(defaultContent);

    res.json({
      success: true,
      message: 'Default content initialized successfully',
      count: createdContent.length
    });
  } catch (error) {
    console.error('Error initializing default content:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initialize default content',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}; 