using Catalog.Application.Mappers;
using Catalog.Application.Queries;
using Catalog.Application.Responses;
using Catalog.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Catalog.Application.Handlers
{
    public class GetAllTypesHandler : IRequestHandler<GetAllTypesQuery, IList<TypesResponse>>
    {
        private readonly ITypeRepository _typeRepository;
        private readonly ILogger<GetAllTypesHandler> _logger;

        public GetAllTypesHandler(ITypeRepository typeRepository, ILogger<GetAllTypesHandler> logger)
        {
            _typeRepository = typeRepository;
            _logger = logger;
        }
        public async Task<IList<TypesResponse>> Handle(GetAllTypesQuery request, CancellationToken cancellationToken)
        {
            var typesList = await _typeRepository.GetAllTypes();
            _logger.LogInformation("Retrieved {ProductTypeCount} product types", typesList.Count());
            return typesList.ToResponseList();
        }
    }
}
