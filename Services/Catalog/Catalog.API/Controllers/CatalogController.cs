using Catalog.Application.Commands;
using Catalog.Application.DTOs;
using Catalog.Application.Mappers;
using Catalog.Application.Queries;
using Catalog.Core.Specifications;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Catalog.API.Controllers
{
    [ApiController]
    [Route("api/v1/[controller]")]
    public class CatalogController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly ILogger<CatalogController> _logger;

        public CatalogController(IMediator mediator, ILogger<CatalogController> logger)
        {
            _mediator = mediator;
            _logger = logger;
        }
        [HttpGet("getAllProducts")]
        public async Task<ActionResult<IList<ProductDto>>> GetAllProducts([FromQuery] CatalogSpecParams catalogSpecParams)
        {
            _logger.LogInformation("Fetching products with {@filter}", catalogSpecParams);
            var query = new GetAllProductsQuery(catalogSpecParams);
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ProductDto>> GetProduct(string id)
        {
            _logger.LogInformation("Fetching product with id {ProductId}", id);
            var query = new GetProductByIdQuery(id);
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("productName/{productName}")]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetProductByName(string productName)
        {
            _logger.LogInformation("Fetching products with name {ProductName}", productName);
            var query = new GetProductByNameQuery(productName);
            var result = await _mediator.Send(query);
            if (result == null || !result.Any())
            {
                return NotFound();
            }
            var dtoList = result.Select(p => p.ToDto()).ToList();
            return Ok(dtoList);
        }

        [HttpPost]
        public async Task<ActionResult<ProductDto>> CreateProduct([FromBody] CreateProductDto createProductDto)
        {
            _logger.LogInformation("Creating product with {@Product}", createProductDto);
            var command = createProductDto.ToCommand();
            var result = await _mediator.Send(command);
            return Ok(result);
        }

        [HttpDelete("id")]
        public async Task<ActionResult> DeleteProduct(string id)
        {
            _logger.LogInformation("Deleting product with id {ProductId}", id);
            var command = new DeleteProductByIdCommand(id);
            var result = await _mediator.Send(command);
            if (!result)
            {
                return NotFound();
            }

            return NoContent();
        }

        [HttpPut("id")]
        public async Task<ActionResult> UpdateProduct(string id, UpdateProductDto updateProductDto)
        {
            _logger.LogInformation("Updating product with id {ProductId}", id);
            var command = updateProductDto.ToCommand(id);
            var result = await _mediator.Send(command);
            if (!result)
            {
                return NotFound();
            }

            return NoContent();
        }

        [HttpGet("getAllBrands")]
        public async Task<ActionResult<IEnumerable<BrandDto>>> GetBrands()
        {
            _logger.LogInformation("Fetching all brands");
            var query = new GetAllBrandsQuery();
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("getAllTypes")]
        public async Task<ActionResult<IEnumerable<BrandDto>>> GetTypes()
        {
            _logger.LogInformation("Fetching all product types");
            var query = new GetAllTypesQuery();
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("brand/{brandName}", Name = "getProductsByBrandName")]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetProductsByBrandName(string brandName)
        {
            _logger.LogInformation("Fetching products for brand {BrandName}", brandName);
            var query = new GetProductsByBrandQuery(brandName);
            var result = await _mediator.Send(query);
            return Ok(result);
        }


    }
}
