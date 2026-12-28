import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Role } from '@warkop-yareh/database';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RealityService } from './reality.service';
import { GalleryDraftDto, SiteDraftDto } from './reality.dto';

@Controller('api/v1/reality')
@Roles(Role.ADMIN, Role.OWNER, Role.SUPERADMIN)
export class RealityController {
  constructor(private readonly reality: RealityService) {}

  @Get('gallery/public')
  @Public()
  async publicGallery() {
    const assets = await this.reality.listGallery(true);
    return {
      data: assets.map(
        ({ id, title, caption, imageUrl, provenance, branchId }) => ({
          id,
          title,
          caption,
          imageUrl,
          provenance,
          branchId,
        }),
      ),
    };
  }

  @Get('gallery')
  async gallery(@Query('cursor') cursor?: string) {
    if (
      cursor !== undefined &&
      (typeof cursor !== 'string' || !cursor.trim() || cursor.length > 128)
    )
      throw new BadRequestException('Invalid gallery cursor');
    const rows = await this.reality.listGallery(false, cursor);
    const data = rows.slice(0, 100);
    return {
      data,
      nextCursor: rows.length > data.length ? (data.at(-1)?.id ?? null) : null,
    };
  }

  @Post('gallery')
  async createGallery(@Body() dto: GalleryDraftDto) {
    return { data: await this.reality.saveGallery(dto) };
  }

  @Patch('gallery/:id')
  async editGallery(@Param('id') id: string, @Body() dto: GalleryDraftDto) {
    return { data: await this.reality.saveGallery(dto, id) };
  }

  @Get('site-content')
  async siteContent() {
    return { data: await this.reality.listSiteDrafts() };
  }

  @Post('site-content')
  async saveSiteContent(@Body() dto: SiteDraftDto) {
    return { data: await this.reality.saveSiteDraft(dto) };
  }
}
