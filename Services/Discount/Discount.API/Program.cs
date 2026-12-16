using Catalog.Infrastructure.Settings;
using Common.Logging;
using Discount.API.Services;
using Discount.Application.Handlers;
using Discount.Core.Repositories;
using Discount.Infrastructure.Repositories;
using Discount.Infrastructure.Settings;
using Serilog;
using System.Reflection;

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog(Logging.ConfigureLogger);
 
// Add services to the container.

// Mediatr
var assemblies = new Assembly[]
{
    Assembly.GetExecutingAssembly(), typeof(CreateDiscountCommandHandler).Assembly
};
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssemblies(assemblies));
builder.Services.AddScoped<IDiscountRepository, DiscountRepository>();
builder.Services.AddGrpc();

// Database Settings
builder.Services.Configure<DatabaseSettings>(
        builder.Configuration.GetSection("DatabaseSettings")
    );

var app = builder.Build();
app.UseSerilogRequestLogging();

// Migrate the database
app.MigrateDatabase();
app.UseRouting();
app.UseEndpoints(endpoints =>
{
    endpoints.MapGrpcService<DiscountService>();
});

app.Run();
