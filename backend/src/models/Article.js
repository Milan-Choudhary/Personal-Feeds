import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      trim: true,
      default: 'Personal Feed'
    },
    sourceUrl: {
      type: String,
      trim: true
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 160
    },
    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
      maxlength: 320
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    markdownContent: {
      type: String,
      default: ''
    },
    content: {
      type: String,
      required: [true, 'Content is required']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true
    },
    image: {
      type: String,
      default: ''
    },
    publishedAt: {
      type: Date,
      default: Date.now
    },
    readingTime: {
      type: Number,
      default: 1,
      min: 1
    },
    language: {
      type: String,
      trim: true,
      default: 'en'
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isTrending: {
      type: Boolean,
      default: false
    },
    views: {
      type: Number,
      default: 0,
      min: 0
    },
    likes: {
      type: Number,
      default: 0,
      min: 0
    },
    bookmarks: {
      type: Number,
      default: 0,
      min: 0
    },
    tags: {
      type: [String],
      default: []
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

articleSchema.index({ sourceUrl: 1 }, { unique: true, sparse: true });
articleSchema.index({ publishedAt: -1 });
articleSchema.index({ isTrending: -1, publishedAt: -1 });
articleSchema.index({ title: 'text', summary: 'text', description: 'text', content: 'text', markdownContent: 'text', category: 'text', tags: 'text' });

export const Article = mongoose.model('Article', articleSchema);
