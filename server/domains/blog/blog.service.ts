
import { eq } from 'drizzle-orm'
import { blog } from '~~/server/db/schema'
import { ConflictException, NotFoundException } from '~~/server/utils/exceptions';
import { generateSlug } from '~~/server/utils/slug.util';
import { blogRepository } from './blog.repository';
import { CreatePostDto } from './schemas';


class BlogService {
  protected readonly repository = blogRepository;

  async create(data: CreatePostDto) {

    const { name,  ...others } = data;
    const slug = generateSlug(name);

    await this.validateSlugUniqueness(slug);

    return await this.repository.create({
      name,
      slug,
      ...others
    })
  }

  async list(){
    return this.repository.findAll()
  }

  async getById(id: string) {
    const project = this.repository.findById(id);

    if(!project) throw new NotFoundException("Project not found")

    return project;
  }

  async getBySlug(slug: string) {
    const project = this.repository.findBySlug(slug);

    if(!project) throw new NotFoundException("Project not found")

    return project;
  }

  async remove(id: string){
    const project = this.repository.findById(id);
    if(!project) throw new NotFoundException('Project not found');
    return this.repository.delete(id)
  }

  private async validateSlugUniqueness(slug: string, id?: string){
    const post = await this.repository.findBySlug(slug);

    if(post) {
      if(id && post.id === id)
        return true;

      throw new ConflictException("Post with slug already exist");      
    }

    return true
  }
}

export const blogService = new BlogService()
