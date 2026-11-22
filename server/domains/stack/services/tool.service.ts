import { ConflictException, NotFoundException } from '~~/server/utils/exceptions';
import { generateSlug } from '~~/server/utils/slug.util';
import { CreateStackToolDto } from '../schemas';
import { stackToolRepository } from '../repositories';
import { stackToolCategoryService } from './tool-type.service';


class StackToolService {
  protected readonly repository = stackToolRepository;
  protected readonly category = stackToolCategoryService;

  async create(data: CreateStackToolDto) {

    const { name, categoryId,  ...others } = data;
    const slug = generateSlug(name);

    await this.validateSlugUniqueness(slug);
    if(categoryId) await this.category.validateExistence(categoryId);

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

    if(!project) throw new NotFoundException("Stack tool not found")

    return project;
  }

  async getBySlug(slug: string) {
    const project = this.repository.findBySlug(slug);

    if(!project) throw new NotFoundException("Stack tool not found")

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

      throw new ConflictException("Stack tool with slug already exist");      
    }

    return true
  }
}

export const stackToolService = new StackToolService()
