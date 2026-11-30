import { projects, projectStack } from '~~/server/db/schema'
import { projectRepository, projectTypeRepository } from '../repositories'
import { BadRequestException, InternalServerErrorException, NotFoundException } from '~~/server/utils/exceptions';
import { CreateProjectDto } from '../schemas';
import { generateSlug } from '~~/server/utils/slug.util';
import { stackToolRepository } from '../../stack';
import { db } from 'hub:db';


class ProjectService {
  protected readonly repository = projectRepository;

  async create(data: CreateProjectDto) {

    const { name, typeId, stackIds, ...others } = data;
    const slug = generateSlug(name);

    if(typeId) await this.validateProjectType(typeId);
    if (stackIds.length) await this.validateStackIds(stackIds)

    return await db.transaction(async (tx) => {
      const [project] = await tx
        .insert(projects)
        .values({
          name,
          slug,
          typeId,
          ...others,
        })
        .returning()
      
      if (!project) {
        throw new InternalServerErrorException(
          "Failed to create project"
        )
      }

      if (stackIds.length) 
        await tx.insert(projectStack).values(
          stackIds.map(stackId => ({
            projectId: project.id,
            stackId
          }))
        )

      return project
    })
  }

  private async validateProjectType(id: string){
    const type = await projectTypeRepository.findById(id);

    if (!type)
      throw new BadRequestException("Invalid Project type")
  }

  private async validateStackIds(ids: string[]){
    const existingStacks = await stackToolRepository.findByIds(ids)

    if (existingStacks.length !== ids.length) {
      throw new BadRequestException("One or more invalid stacks")
    }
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

  async getFeatured() {
    return this.repository.findFeatured()
  }

  async remove(id: string){
    const project = this.repository.findById(id);
    if(!project) throw new NotFoundException('Project not found');
    return this.repository.delete(id)
  }
}

export const projectService = new ProjectService()
