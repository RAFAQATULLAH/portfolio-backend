import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import openApiDocument from '../../openapi.json' with { type: 'json' };

export const openApiRouter = Router();
openApiRouter.get('/openapi.json', (_request, response) => response.json(openApiDocument));

export const swaggerUiRouter = Router();
swaggerUiRouter.use('/', swaggerUi.serve, swaggerUi.setup(openApiDocument));

