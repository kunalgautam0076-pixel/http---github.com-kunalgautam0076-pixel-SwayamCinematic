import mongoose from 'mongoose';

const journalPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImage: { type: String, required: true },
    category: { type: String, default: 'Wedding Stories' },
    readTime: { type: String, default: '4 min read' },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('JournalPost', journalPostSchema);