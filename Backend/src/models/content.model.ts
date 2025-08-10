import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db.config';

// Interface for Content attributes
interface ContentAttributes {
  id: number;
  section: string;
  title: string;
  subtitle: string;
  description: string;
  extendedDescription?: string;
  buttonText?: string;
  images?: string;
  stats?: string;
  steps?: string;
  testimonials?: string;
  links?: string;
  copyright?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface for Content creation (optional fields)
interface ContentCreationAttributes extends Optional<ContentAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Content extends Model<ContentAttributes, ContentCreationAttributes> implements ContentAttributes {
  public id!: number;
  public section!: string;
  public title!: string;
  public subtitle!: string;
  public description!: string;
  public extendedDescription?: string;
  public buttonText?: string;
  public images?: string;
  public stats?: string;
  public steps?: string;
  public testimonials?: string;
  public links?: string;
  public copyright?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Content.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    section: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    subtitle: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    extendedDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    buttonText: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    images: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON string of image URLs',
    },
    stats: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON string of statistics data',
    },
    steps: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON string of how-it-works steps',
    },
    testimonials: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON string of testimonials data',
    },
    links: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON string of footer links',
    },
    copyright: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'content',
    timestamps: true,
  }
);

export default Content; 