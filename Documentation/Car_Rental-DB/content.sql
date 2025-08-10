-- Content Management Table for Car Rental Website
-- This table stores all website content sections including About Us, Hero, Footer, etc.

CREATE TABLE `content` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `section` varchar(50) NOT NULL COMMENT 'Section identifier (hero, about, footer, etc.)',
  `title` varchar(255) NOT NULL COMMENT 'Main title for the section',
  `subtitle` varchar(500) NOT NULL COMMENT 'Subtitle or secondary title',
  `description` text NOT NULL COMMENT 'Main description content',
  `extendedDescription` text DEFAULT NULL COMMENT 'Additional detailed description',
  `buttonText` varchar(100) DEFAULT NULL COMMENT 'Button text if applicable',
  `images` text DEFAULT NULL COMMENT 'JSON string of image URLs',
  `stats` text DEFAULT NULL COMMENT 'JSON string of statistics data',
  `steps` text DEFAULT NULL COMMENT 'JSON string of how-it-works steps',
  `testimonials` text DEFAULT NULL COMMENT 'JSON string of testimonials data',
  `links` text DEFAULT NULL COMMENT 'JSON string of footer links',
  `copyright` varchar(255) DEFAULT NULL COMMENT 'Copyright text for footer',
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `section_unique` (`section`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Website content management table';

-- Insert default About Us content
INSERT INTO `content` (`section`, `title`, `subtitle`, `description`, `extendedDescription`, `stats`) VALUES
('about', 'About Us', 'Trusted self-drive car rental service in Coimbatore since 2012', 'Car Rento started in 2020 with a vision to provide affordable and reliable self-drive car rental services in Coimbatore. Named after Gogularamanaa, a Web Developer, we''ve grown to become one of the premier car rental companies in the region.', 'We prioritize your safety and comfort, offering a diverse fleet of well-maintained vehicles to suit every need and budget. Whether you need a compact car for city driving or a spacious SUV for family trips, we''ve got you covered.', '[{"value":"500+","label":"Happy Customers"},{"value":"50+","label":"Vehicles"},{"value":"10+","label":"Years Experience"}]');

-- Insert default Hero content
INSERT INTO `content` (`section`, `title`, `subtitle`, `description`, `buttonText`, `images`) VALUES
('hero', 'Affordable Self-Drive Car Rentals', 'Experience the freedom of the road with our well-maintained fleet', 'Affordable rates, flexible bookings, and exceptional service in Coimbatore.', 'SEARCH CARS', '["s1.jpg","s2.jpg","s-3.jpg"]');

-- Insert default How It Works content
INSERT INTO `content` (`section`, `title`, `subtitle`, `description`, `steps`) VALUES
('how-it-works', 'How It Works', 'Rent a car in just 4 simple steps', 'Simple and straightforward process to get you on the road quickly.', '[{"title":"1. Choose Your Car","description":"Select from our wide range of vehicles","icon":"fa-id-card"},{"title":"2. Get Verified","description":"Complete quick verification to rent a car","icon":"fa-car"},{"title":"3. Pick Up & Drive","description":"Collect your car and enjoy the journey","icon":"fa-map-marker-alt"},{"title":"4. Return","description":"Drop off the car when you''re done","icon":"fa-hand-holding-heart"}]');

-- Insert default Testimonials content
INSERT INTO `content` (`section`, `title`, `subtitle`, `description`, `testimonials`) VALUES
('testimonials', 'Customer Testimonials', 'What our customers say about their experience', 'Real feedback from our satisfied customers.', '[{"car":"Maruti 800","author":"Ramanaa","rating":5,"content":"The car offers a smooth and reliable ride with good fuel efficiency. The interior is well-designed, and the controls are user-friendly. Performance is reliable, making it a great choice for daily use.","image":"maruti.jpeg"},{"car":"Honda City","author":"Gogul","rating":4.5,"content":"Excellent comfort with outstanding performance. The spacious interior and smooth handling make every journey enjoyable. Highly recommended for both city driving and long trips.","image":"honda.jpeg"}]');

-- Insert default Contact content
INSERT INTO `content` (`section`, `title`, `subtitle`, `description`, `images`) VALUES
('contact', 'Contact Us', 'Have questions? Get in touch with our team', 'We''re here to help with all your car rental needs.', '["contactus.jpg"]');

-- Insert default Footer content
INSERT INTO `content` (`section`, `title`, `subtitle`, `description`, `copyright`, `links`) VALUES
('footer', 'Footer', '', '', '© 2024 Car Rento. All rights reserved.', '[{"text":"Home","url":"/"},{"text":"About","url":"/about"},{"text":"Cars","url":"/cars"},{"text":"Contact","url":"/contact"}]');

-- Create indexes for better performance
CREATE INDEX `idx_section` ON `content` (`section`);
CREATE INDEX `idx_created_at` ON `content` (`createdAt`);
CREATE INDEX `idx_updated_at` ON `content` (`updatedAt`);

-- Add comments for documentation
ALTER TABLE `content` COMMENT = 'Website content management table - stores all dynamic content for the car rental website';

-- Grant permissions (adjust as needed for your database user)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON `content` TO 'your_db_user'@'localhost';