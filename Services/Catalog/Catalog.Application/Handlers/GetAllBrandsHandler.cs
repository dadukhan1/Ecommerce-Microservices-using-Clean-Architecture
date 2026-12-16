using Catalog.Application.Mappers;
using Catalog.Application.Queries;
using Catalog.Application.Responses;
using Catalog.Core.Repositories;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Catalog.Application.Handlers
{
    public class GetAllBrandsHandler : IRequestHandler<GetAllBrandsQuery, IList<BrandResponse>>
    {
        private readonly IBrandRepository _brandRepository;
        private readonly ILogger<GetAllBrandsHandler> _logger;

        public GetAllBrandsHandler(IBrandRepository brandRepository, ILogger<GetAllBrandsHandler> logger)
        {
            _brandRepository = brandRepository;
            _logger = logger;
        }
        async Task<IList<BrandResponse>> IRequestHandler<GetAllBrandsQuery, IList<BrandResponse>>.Handle(GetAllBrandsQuery request, CancellationToken cancellationToken)
        {
            var brandList = await _brandRepository.GetAllBrands();
            _logger.LogInformation("Retrieved {BrandCount} product brands", brandList.Count());
            return brandList.ToResponseList();
        }
    }
}
