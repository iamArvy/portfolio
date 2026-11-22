import { ConflictException, NotFoundException } from '~~/server/utils/exceptions';
import { generateSlug } from '~~/server/utils/slug.util';
import { CreateStackToolCategoryDto } from '../schemas';
import { stackToolCategoryRepository } from '../repositories';


class StackToolCategoryService {
  protected readonly repository = stackToolCategoryRepository;

  async create(data: CreateStackToolCategoryDto) {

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
    const item = this.repository.findById(id);

    if(!item) throw new NotFoundException("Stack Tool Category not found")

    return item;
  }

  async getBySlug(slug: string) {
    const item = this.repository.findBySlug(slug);

    if(!item) throw new NotFoundException("Stack Tool Category not found")

    return item;
  }

  async remove(id: string){
    const project = this.repository.findById(id);
    if(!project) throw new NotFoundException('Project not found');
    return this.repository.delete(id)
  }

  private async validateSlugUniqueness(slug: string, id?: string){
    const item = await this.repository.findBySlug(slug);

    if(item) {
      if(id && item.id === id)
        return true;

      throw new ConflictException("Stack Tool Category with slug already exist");      
    }

    return true
  }

  async validateExistence(id: string){
    const item = await this.repository.findById(id);

    if(!item) throw new BadRequestException("Invalid Stack Tool Category")

    return item
  }
}

export const stackToolCategoryService = new StackToolCategoryService()
